import {editableTemplate,blankStore,isCaseList} from '../shared/cms/case-editing.mjs'
import './check-card-fields.mjs'
import {systemCabinetDocument,systemCabinetSectionsPath,systemCabinetSections,systemCabinetSectionDefinition,systemCabinetSectionTitle,withSystemCabinetSections} from '../shared/cms/system-cabinet-sections.mjs'
import {newsCategoryDocument,newsOverviewEntry,effectiveNewsOverviewBody} from '../shared/cms/news-categories.mjs'
import {knowledgeRelatedDocument,knowledgeRelatedBlock,knowledgeRelatedHref,knowledgeRelatedFields,knowledgeRelatedHeading,knowledgeRelatedArticles,effectiveKnowledgeRelatedBody} from '../shared/cms/knowledge-related.mjs'
import {knowledgeListDocument,knowledgeListBlock,knowledgeListFields,knowledgeListHeading,knowledgeListSchema,knowledgeListEnglishTitle,withKnowledgeListEnglishTitle,knowledgeListArticleIds,knowledgeListArticles,withKnowledgeListArticleIds,knowledgeListSelectionPath,toggleKnowledgeListArticle,featureKnowledgeListArticle,restoreKnowledgeListArticle,withKnowledgeListItems,hasNewKnowledgeArticles,knowledgeListLayout} from '../shared/cms/knowledge-list-heading.mjs'
import {knowledgeItemContent,knowledgeArticleFocus} from '../shared/cms/knowledge-editor.mjs'
import {fieldLocationTarget} from '../shared/cms/field-locations.mjs'
import {builderBrandCards,builderBrandAnchor,effectiveBuilderBrandsBody,updateBuilderBrandCards,builderBrandHeadingFields,builderBrandHeadings,builderBrandTitleParts,builderBrandHeadingAnchor} from '../shared/cms/builder-brands.mjs'
import {franchiseNewsDocument,franchiseNewsHeadingFields,franchiseNewsHeading,franchiseNewsSecondParts,effectiveFranchiseNewsBody,franchiseNewsAnchor} from '../shared/cms/franchise-news-headings.mjs'
import {franchiseFaqDocument,franchiseFaqHeadingFields,franchiseFaqHeading,franchiseFaqParts,effectiveFranchiseFaqBody,franchiseFaqAnchor} from '../shared/cms/franchise-faq.mjs'
import {updateFranchiseSupportPart,franchiseSupportParts,franchiseSupportFields,effectiveFranchiseSupportBody,franchiseSupportAnchor} from '../shared/cms/franchise-support.mjs'
import {franchiseMarketingDocument,franchiseMarketingHeadingFields,franchiseMarketingHeading,franchiseMarketingParts,franchiseMarketingAnchor,effectiveFranchiseMarketingBody} from '../shared/cms/franchise-marketing.mjs'
import {franchiseInvitationHeading,franchiseInvitationAnchor,effectiveFranchiseInvitationBody} from '../shared/cms/franchise-invitation.mjs'
import {franchiseAdvantageHeadingFields,franchiseAdvantagesHeading,franchiseAdvantageAnchor,effectiveFranchiseAdvantagesBody} from '../shared/cms/franchise-advantages.mjs'
import {franchisePartnersDocument,franchisePartnerHeadingFields,franchisePartnersHeading,franchisePartnerAnchor,effectiveFranchisePartnersBody,franchisePartnerVideoTitle} from '../shared/cms/franchise-partners.mjs'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {runInNewContext} from 'node:vm'
import {createHash,randomUUID} from 'node:crypto'
import ts from 'typescript'
import {ref,reactive,computed,watch,nextTick,effectScope} from 'vue'
import {pageEditors,pageBlocks,searchResultLink,activityArticleRedirect,newsArticleRedirect,seriesCardRedirect} from '../shared/cms/page-editors.mjs'
import {checkPageBody,editorSchema} from '../server/cms/page-editors.mjs'
import {franchiseHeroGroups,workbenchBlocks,itemKey,itemCaption,itemThumbnail,positionContent,freshArticleValue,thumbnailPlaceholder,inspirationPosition,pagePositionContent,newsBreadcrumbPosition,homeHeroPosition,itemWebsitePath,articleDateLabel,updateArticleField,recentArticleIndexes,updateFranchiseMarqueeImage,updateFranchiseFaqDestination} from '../shared/cms/workbench.mjs'
import {seriesEditorSections,seriesEditorSchema,sectionForSeriesField,seriesIntroText,seriesIntroParagraphs} from '../shared/cms/series-editor.mjs'
import {pagePositions,storeCaseSharedSections,storeCaseSharedGroup,storeCaseSharedPosition} from '../shared/cms/positions.mjs'
import {firstImage} from '../shared/cms/workflow.mjs'
import {blockThumbnail} from '../shared/cms/page-editors.mjs'
import {valueAt,withValue,searchPages,pageTaskLink,pageSummary,storeCasesPageId,storeCaseRedirect,retiredBuilderPartnersRedirect,builderCatalogueRedirect} from '../shared/cms/page-editors.mjs'
import {sameContent,pageChanges,changeImpacts,blockImpacts,publishReview,pageSearchItems,pageMedia,hasPageChanges,itemPublication} from '../shared/cms/changes.mjs'
import {normalizeVideos,validate} from '../server/cms/content.mjs'
import {readableError,workspaceSummariesFromRows} from '../server/cms/workspaces.mjs'
import {editingSchema} from '../shared/cms/presentation.mjs'
import {compareNewsDates,franchiseNewsIds,publicContent} from '../shared/cms/public-content.mjs'
import {aboutBreadcrumb,activityBreadcrumb,builderCatalogueBreadcrumb,franchiseDownloadBreadcrumb,latestNewsBreadcrumb,serviceBreadcrumb,storeBreadcrumb,storeCaseBreadcrumb,videoBreadcrumb} from '../shared/cms/page-breadcrumbs.mjs'
import {newsHeroPosition} from '../shared/cms/workbench.mjs'
import {builderCatalogueNoticeAnchor,builderCatalogueNoticeFields,builderCatalogueNotice,builderCataloguePreviewText,builderCataloguePreviewPlaceholder} from '../shared/cms/builder-catalogue.mjs'
import {remainingHomeHeadings,homeRemainingHeading,effectiveHomeHeadingBody} from '../shared/cms/home-headings.mjs'
import {caseSources,caseSourceDisplayLabel,caseManagementRows,filterCaseManagement,storeCaseManagementLink,caseManagementReturn} from '../shared/cms/case-management.mjs'
import {HOME_STORES_ID,homeStoreListSchema} from '../shared/cms/store-location.mjs'
import {knowledgeSearchExample,knowledgeListSearchDefaults} from '../shared/cms/search-settings.mjs'
import {serviceHeading,serviceHeadingDocument} from '../shared/cms/service-headings.mjs'
import {pageFieldValue} from '../shared/cms/page-editors.mjs'
import {headingFieldLabel} from '../shared/cms/heading-labels.mjs'
import {cataloguePreviewHref,groupProductCareTitle,productCatalogueDocument,productCatalogueText,productCatalogueFields,productCatalogueTitle} from '../shared/cms/product-catalogue.mjs'
import {builderStrengthsCopy,builderStrengthsDocument} from '../shared/cms/builder-strengths.mjs'
import {builderHomeOneImage,builderHomeOneImages} from '../shared/cms/builder-home-one.mjs'
import {builderAppointmentHeading,builderAppointmentHeadingFields} from '../shared/cms/builder-appointment.mjs'
import {storeCaseContentPosition} from '../shared/cms/store-case-content.mjs'
import {storeCaseRecommendationDestination} from '../shared/cms/store-case-links.mjs'
const seed=JSON.parse(await readFile(new URL('../shared/cms/seed.json',import.meta.url)))
const docs=seed.map(d=>({...d,body:d.data,schema:editorSchema({...d,schemaJson:JSON.stringify(d.schema)})}))
{
 const homeBlocks=workbenchBlocks('home',pageBlocks(pageEditors[0],docs))
 const heroBlock=homeBlocks.find(b=>b.id==='home:主視覺輪播'),promiseBlock=homeBlocks.find(b=>b.id==='home:品牌承諾')
 const hero=docs.find(d=>d.id==='view-components-home-HomeHero'),project=docs.find(d=>d.id==='view-components-home-HomeProject')
 const saved={[hero.id]:hero.body,[project.id]:project.body},edited=structuredClone(saved)
 const context={heroTitlePages:[{href:'/home-style/basic-plus',title:'Basic+',fallbackTitle:'Basic+'}]}
 const links=impacts=>impacts.map(i=>i.href)
 assert.deepEqual(links(blockImpacts(heroBlock,[],context)),['/#hero-title','/home-style/basic-plus'])
 assert.deepEqual(links(blockImpacts(promiseBlock,[],context)),['/#brand-promise'])
 edited[project.id].copy.text3+='其他區塊修改'
 edited[hero.id].slides[0].description+='輪播描述修改'
 let changes=pageChanges(homeBlocks,[hero,project],saved,edited,context)
 assert.deepEqual(links(blockImpacts(heroBlock,changes,context)),['/#hero-title'])
 edited[hero.id].slides[0].title='有專屬圖文的系列'
 changes=pageChanges(homeBlocks,[hero,project],saved,edited,context)
 assert.deepEqual(links(blockImpacts(heroBlock,changes,context)),['/#hero-title'])
 edited[hero.id].slides.find(s=>s.route==='/home-style/basic-plus').title='Basic+ 預設標題'
 changes=pageChanges(homeBlocks,[hero,project],saved,edited,context)
 assert.deepEqual(links(blockImpacts(heroBlock,changes,context)),['/#hero-title','/home-style/basic-plus'])
 assert.deepEqual(links(changeImpacts([{documentId:'data-kitchenStyles',path:'KITCHEN_STYLES.0.desc'}])),['/#kitchen-series'])
 assert.deepEqual(links(changeImpacts([{documentId:'site-visuals',path:'images.asset_82b9dd3e'}])),['/franchising/intro','/franchising/form','/franchising/download'])
 assert.deepEqual(changeImpacts([{documentId:'site-visuals',path:'brandVideoId'}]),[])
 assert.deepEqual(changeImpacts([{documentId:'data-builders',path:'builderPartners.0.name'}]),[])
 assert.deepEqual(links(changeImpacts([{documentId:'data-brandPavilions',path:'pavilionNotice.0'}])),['/about/exhibition'])
 assert.deepEqual(links(changeImpacts([{documentId:'news-articles',path:'items.0.detail.paragraphs.0',category:'latest',slug:'test'}])),['/news/latest/test'])
}
for(const value of ['lbSOIDpM5Ic',' lbSOIDpM5Ic?si=abc ','https://youtu.be/lbSOIDpM5Ic?si=abc','https://www.youtube.com/watch?v=lbSOIDpM5Ic']){
 assert.equal(normalizeVideos(value,{format:'youtube'}),'lbSOIDpM5Ic')
}
for(const value of ['lbSOIDpM5IcZ','https://example.com/watch?v=lbSOIDpM5Ic'])assert.throws(()=>normalizeVideos(value,{format:'youtube'}),/YouTube/)
const newsDoc=docs.find(d=>d.id==='news-articles'),invalid=structuredClone(newsDoc.body);invalid.items[0].detail.videoId='無效網址'
assert.throws(()=>normalizeVideos(invalid,newsDoc.schema),e=>{const issue=readableError(e,newsDoc.id,editingSchema(newsDoc.schema,newsDoc.id),invalid);assert.equal(issue.fieldErrors[0].path,'items.0.detail.videoId');assert.match(issue.message,/YouTube/);assert(issue.message.includes(invalid.items[0].summary.title));return true})
for(const p of pageEditors){
 const old=pageBlocks(p,docs.filter(d=>p.ids.includes(d.id))),before=JSON.stringify(old),next=workbenchBlocks(p.id,old)
 const paths=blocks=>blocks.flatMap(b=>b.fields.filter(f=>!f.aliasOf).map(f=>f.documentId+':'+f.path)).sort()
 const aliases=next.flatMap(b=>b.fields.filter(f=>f.aliasOf));assert.equal(aliases.length,p.id==='franchise'?1:0,'Only the explicit shared invitation control may alias an existing field')
 for(const field of aliases)assert(old.find(b=>b.id===field.aliasOf)?.fields.some(f=>f.documentId===field.documentId&&f.path===field.path),'An alias must reference an unchanged canonical field')
 assert.deepEqual(paths(next),paths(old),p.id+' must preserve every field exactly once')
 assert.equal(JSON.stringify(old),before,'Display grouping cannot mutate server field definitions')
 for(const b of old)assert(next.some(n=>n.aliases.includes(b.id)),'Old block link missing: '+b.id)
 assert(pagePositions[p.id],p.id+' requires an explicit page position')
 for(const b of next.filter(b=>!b.secondary)){
  assert(b.hint&&b.kind,p.id+' '+b.name+' needs a clear purpose and image layout')
  assert(b.positionIndex||p.id==='inspiration',p.id+' '+b.name+' needs an explicit website location')
  assert(!/^(標題與說明|整頁共用文字|列表標題與按鈕|圖片集)$/.test(b.name))
  const values=Object.fromEntries(docs.map(d=>[d.id,d.body])),snapshot=JSON.stringify(values),scene=pagePositionContent(b,values)
  assert.equal(scene.kind,b.kind);assert.equal(JSON.stringify(values),snapshot,'Position views must never change content')
  if(scene.image)assert.match(scene.image,/^(?:\/|https?:|data:image)/)
  assert(!b.fields.some(f=>/版面文字|顯示文字（第|內容欄位/.test(f.label)),p.id+' '+b.name+' contains an unclear field name')
  for(const f of b.fields)assert.equal(f.label,headingFieldLabel(f.label),p.id+' '+b.name+'標題欄位命名須統一')
 }
}
const home=workbenchBlocks('home',pageBlocks(pageEditors[0],docs))
assert.deepEqual(home.filter(b=>!b.secondary).map(b=>b.name),['首頁輪播圖片','品牌系列','設計風格圖片','廚房產品','集團品牌標誌','設計案例','品牌承諾','全台門市據點'])
const seriesPage=pageEditors.find(p=>p.id==='series'),series=pageBlocks(seriesPage,docs)
assert.deepEqual(seriesPage.ids,['data-kitchenSeries'])
assert.deepEqual(series.filter(b=>!b.secondary).map(b=>b.name),['品牌系列內頁'])
assert(series[0].aliases.includes('series:系列內頁'))
const seriesSchema=series[0].fields.find(field=>field.path==='KITCHEN_SERIES_PAGES').schema.item
const sections=seriesEditorSections.map(part=>seriesEditorSchema(seriesSchema,part.id))
const seriesDocument=docs.find(d=>d.id==='data-kitchenSeries'),seriesBefore=JSON.stringify(seriesDocument.body)
for(const pageSchema of [seriesSchema,editingSchema(seriesDocument.schema,seriesDocument.id).fields.AI_KITCHEN_PAGE]){
 const slides=pageSchema.fields.heroSlides
 assert.equal(slides.label,'主視覺輪播圖片')
 assert.equal(slides.item.label,'圖片檔案')
 for(const page of seriesDocument.body.KITCHEN_SERIES_PAGES){
  for(const [index,image] of page.heroSlides.entries()){
   assert.equal(itemCaption(image,index,slides),'圖片 '+(index+1),page.name+' carousel must not use the file path as its heading')
   assert.equal(itemThumbnail(image,slides),image,page.name+' carousel must retain its thumbnail')
   assert.equal(slides.item.format,'media',page.name+' carousel must offer the image picker')
  }
 }
}
assert.equal(JSON.stringify(seriesDocument.body),seriesBefore,'Carousel editor metadata must preserve images, order and stories')
for(const root of [seriesSchema,editingSchema(seriesDocument.schema,seriesDocument.id).fields.AI_KITCHEN_PAGE]){
 assert.equal(root.fields.intro.hideLegend,true)
 assert.equal(root.fields.intro.fields.paragraphs.label,'介紹文字')
 assert.equal(root.fields.intro.fields.paragraphs.editor,'paragraph-text')
}
for(const [index,page] of seriesDocument.body.KITCHEN_SERIES_PAGES.entries()){
 const paragraphs=page.intro.paragraphs,text=seriesIntroText(paragraphs)
 assert.equal(text,paragraphs.join('\n'),page.name+' must display every paragraph in its original order')
 assert.equal(seriesIntroParagraphs(text,paragraphs),paragraphs,'Opening or unchanged input must retain the exact original array')
 const changed=withValue(seriesDocument.body,`KITCHEN_SERIES_PAGES.${index}.intro.paragraphs`,seriesIntroParagraphs(text+'\n 新增段落 ',paragraphs))
 assert.deepEqual(changed.KITCHEN_SERIES_PAGES[index].intro.paragraphs,[...paragraphs,' 新增段落 '])
 validate(changed,seriesDocument.schema)
 const restored=withValue(changed,`KITCHEN_SERIES_PAGES.${index}.intro.paragraphs`,paragraphs)
 assert.deepEqual(restored,seriesDocument.body,'Only the selected introduction may change')
}
assert.deepEqual(seriesIntroParagraphs(' 前段 \r\n\r\n後段\n'),[' 前段 ','','後段',''])
const embeddedIntro=['原有\n段內換行','第二段']
assert.equal(seriesIntroParagraphs(seriesIntroText(embeddedIntro),embeddedIntro),embeddedIntro)
{
 const source=await readFile(new URL('../components/admin/AdminParagraphText.vue',import.meta.url),'utf8')
 const script=source.match(/<script setup[^>]*>([\s\S]*?)<\/script>/)[1].replace(/^import .*$/gm,'')
 const props=reactive({modelValue:['第一段','第二段'],label:'介紹文字'}),events=[],lifecycle={}
 let resizeCallback,observed,disconnected=false
 const context={ref,computed,watch,nextTick,seriesIntroText,seriesIntroParagraphs,defineProps:()=>props,defineEmits:()=>((name,value)=>{events.push({name,value});props.modelValue=value}),onMounted:fn=>lifecycle.mount=fn,onBeforeUnmount:fn=>lifecycle.unmount=fn,ResizeObserver:class{constructor(fn){resizeCallback=fn}observe(el){observed=el}disconnect(){disconnected=true}}}
 const scope=effectScope()
 scope.run(()=>runInNewContext(ts.transpileModule(script+'\nthis.ui={input,text,update};',{compilerOptions:{target:ts.ScriptTarget.ES2022}}).outputText,context))
 const element={style:{},scrollHeight:280,offsetHeight:302,clientHeight:300}
 context.ui.input.value=element;lifecycle.mount()
 assert.equal(events.length,0,'Mounting the multiline editor must not emit or write content')
 assert.equal(context.ui.text.value,'第一段\n第二段');assert.equal(element.style.height,'282px');assert.equal(observed,context.ui.input.value)
 context.ui.update({target:{value:' 改寫 \n\n第二段\n'}});await nextTick()
 assert.deepEqual(Array.from(props.modelValue),[' 改寫 ','','第二段',''])
 props.modelValue=['還原第一段','還原第二段'];await nextTick()
 assert.equal(context.ui.text.value,'還原第一段\n還原第二段','Cancellation must refresh the complete textarea')
 element.scrollHeight=560;resizeCallback([{contentRect:{width:300}}]);assert.equal(element.style.height,'562px','Narrower columns must expand the textarea')
 lifecycle.unmount();scope.stop();assert(disconnected,'Resize observation must stop when the editor unmounts')
 const fieldsSource=await readFile(new URL('../components/admin/AdminFields.vue',import.meta.url),'utf8'),fieldsScript=fieldsSource.match(/<script setup[^>]*>([\s\S]*?)<\/script>/)[1].replace(/^import .*$/gm,'')
 const path='KITCHEN_SERIES_PAGES.0.intro.paragraphs',issues=ref([{documentId:'data-kitchenSeries',path:path+'.1',message:'第二段最多 30000 字'}]),fieldContext={computed,ref,useId:()=> 'intro-error',inject:()=>issues,defineProps:()=>({schema:{editor:'paragraph-text'},documentId:'data-kitchenSeries',path}),defineEmits:()=>()=>{}}
 runInNewContext(ts.transpileModule(fieldsScript+'\nthis.error=fieldError;this.describedby=describedby;',{compilerOptions:{target:ts.ScriptTarget.ES2022}}).outputText,fieldContext)
 assert.equal(fieldContext.error.value,'第二段最多 30000 字');assert.equal(fieldContext.describedby.value,'intro-error')
}
assert.equal(JSON.stringify(seriesDocument.body),seriesBefore,'Introduction editing must not mutate source data')
console.log('PASS series introductions: all ten complete texts, exact paragraphs/whitespace, no initial writes, scoped edit/restore, auto height and nested field errors')
assert.deepEqual(seriesEditorSections.map(part=>part.name),['主視覺輪播','探索廚房美學','套系與特色','板材顏色選擇','廚房電器推薦','風格廚房實例'])
assert.deepEqual(sections.flatMap(section=>Object.keys(section.fields).filter(key=>key!=='buttonDestinations')).sort(),
 Object.keys(seriesSchema.fields).filter(key=>key!=='buttonDestinations'&&!seriesSchema.fields[key].hidden).sort())
assert.deepEqual(sections.flatMap(section=>Object.keys(section.fields.buttonDestinations?.fields||{})).sort(),
 Object.keys(seriesSchema.fields.buttonDestinations.fields).sort())
const seriesTemplate=await readFile(new URL('../components/internal/KitchenSeriesPage.vue',import.meta.url),'utf8')
for(const part of seriesEditorSections){
 assert(seriesTemplate.includes('id="'+part.anchor+'"'),part.name+' must have a website anchor')
 for(const field of part.fields)assert.equal(sectionForSeriesField('KITCHEN_SERIES_PAGES.0.'+field)?.id,part.id)
 for(const button of part.buttons)assert.equal(sectionForSeriesField('KITCHEN_SERIES_PAGES.1.buttonDestinations.'+button)?.id,part.id)
}

const homeSeries=home.find(b=>b.id==='home:品牌系列')
assert(homeSeries.fields.some(f=>f.path==='KITCHEN_STYLES'))
assert.equal(searchPages([{title:'首頁',blocks:home}],'首頁與選單系列卡片')[0].block.id,homeSeries.id)
const oldCards=seriesCardRedirect({sitePage:'series',block:'series:首頁與選單系列卡片',section:'design',q:'AI',page:'2',list:'data-kitchenStyles:KITCHEN_STYLES',item:'aikitchen'})
assert.deepEqual(oldCards,{path:'/admin/home',query:{section:'design',q:'AI',page:'2',returnPath:'/admin/content',sitePage:'home',block:'home:品牌系列',list:'data-kitchenStyles:KITCHEN_STYLES',item:'aikitchen'}})
assert.equal(seriesCardRedirect({sitePage:'series',block:'series:系列內頁'}),undefined)
const guidePage=pageEditors.find(p=>p.id==='knowledge'),guideBlocks=pageBlocks(guidePage,docs)
assert.deepEqual(guideBlocks.filter(b=>!b.secondary).map(b=>b.name),['主視覺標題','麵包屑編輯設定','廚房裝修指南列表頁','文章管理','文章下方延伸閱讀','頁面共用設定'])
const guideArticles=guideBlocks.find(b=>b.name==='文章管理'),guideShared=guideBlocks.find(b=>b.name==='頁面共用設定')
assert(guideArticles.aliases.includes('knowledge:系統櫃板材比較'))
assert(guideBlocks.find(b=>b.id===knowledgeRelatedBlock).aliases.includes('knowledge:延伸文章按鈕'))
assert.deepEqual(guideArticles.fields.filter(f=>!f.formGroup).map(f=>[f.documentId,f.path]),[['knowledge-articles','items']])
assert(guideArticles.fields.some(f=>f.path==='systemCabinetMaterials'&&f.formGroup==='系統櫃板材比較'))
const guideSearch=guideBlocks.find(b=>b.name==='顯示與搜尋設定')
assert(guideSearch.secondary);assert.equal(guideSearch.fields.length,3)
assert(guideSearch.aliases.includes('knowledge:文章顯示設定'))
for(const p of pageEditors){
 const blocks=workbenchBlocks(p.id,pageBlocks(p,docs))
 for(const block of blocks)for(const field of block.fields)if(['cmsSettings','seo'].includes(field.path)){
  assert(block.secondary,p.id+': search settings must be under Other settings')
  assert.equal(block.name,'顯示與搜尋設定');assert(!field.schema.advanced)
  assert.equal(block.hint,'官網顯示開關與搜尋結果文字')
 }
}
const seoBodies=Object.fromEntries(docs.map(d=>[d.id,d.body])),seoBefore=JSON.stringify(seoBodies)
assert.deepEqual(knowledgeSearchExample('view-pages-knowledge-index',seoBodies,{}).title,knowledgeListSearchDefaults.title)
for(const [id,system] of [['view-pages-knowledge-design-systemcabinet',true],['view-pages-knowledge-design-slug-',false]]){
 const article=seoBodies['knowledge-articles'].items.find(i=>i.enabled!==false&&(system?i.slug==='systemcabinet':i.slug!=='systemcabinet'))
 const example=knowledgeSearchExample(id,seoBodies,{seoTitle:'',seoDescription:''})
 assert.equal(example.title,article.summary.title+'｜SAKURA 整體廚房');assert.equal(example.description,article.summary.excerpt)
 assert.equal(knowledgeSearchExample(id,seoBodies,{seoTitle:'自訂搜尋標題',seoDescription:'自訂摘要'}).title,'自訂搜尋標題')
}
assert.equal(JSON.stringify(seoBodies),seoBefore,'Automatic SEO examples must not write duplicate data')
const sourceFieldLabel=f=>f.schema.sharedSetting?.sourceLabel||f.label
const knowledgeListing=docs.find(d=>d.id==='view-pages-knowledge-index')
{
 const list=guideBlocks.find(b=>b.id===knowledgeListBlock),before=structuredClone(knowledgeListing.body),snapshot=JSON.stringify(before),id=knowledgeListDocument
 assert.equal(list.kind,'knowledge-list');assert.equal(list.href,'/knowledge#kitchen-guide-heading')
 assert.deepEqual(list.fields.map(f=>f.path),[...Object.keys(knowledgeListFields).map(key=>'copy.'+key),knowledgeListSelectionPath])
 assert.deepEqual(Object.values(list.fields.find(f=>f.path==='copy.listEnglishTitle').schema.fields).map(f=>f.label),['前段文字','金色文字','後段文字'])
 const expected={listEnglishLabel:'Straight From The Newsroom',listEnglishLead:'Explore Our',listChineseTitle:'廚房裝修指南',listEnglishTitle:{before:'Take A ',accent:'Look At Our',after:' Latest Articles'}}
 assert.deepEqual(knowledgeListHeading(before.copy),expected)
 assert.deepEqual(knowledgeListSchema(id,knowledgeListing.schema),knowledgeListing.schema)
 const withDefaults={...before,copy:{...before.copy,...knowledgeListHeading(before.copy)}}
 assert(!hasPageChanges([list],{[id]:before},{[id]:withDefaults}))
 assert.deepEqual(pageChanges([list],[knowledgeListing],{[id]:before},{[id]:withDefaults}),[])
 for(const path of ['copy.listEnglishLabel','copy.listEnglishLead','copy.listChineseTitle','copy.listEnglishTitle.before','copy.listEnglishTitle.accent','copy.listEnglishTitle.after']){
  const next=withValue(withDefaults,path,'列表編輯驗收')
  checkPageBody(guidePage,id,before,next,knowledgeListing.schema);validate(next,knowledgeListing.schema)
  const changes=pageChanges([list],[knowledgeListing],{[id]:before},{[id]:next})
  assert.equal(changes.length,1);assert.equal(changes[0].path,path);assert.equal(changes[0].before,valueAt(withDefaults,path));assert.equal(changes[0].after,'列表編輯驗收')
  assert.deepEqual(changeImpacts(changes).map(target=>target.href),['/knowledge#kitchen-guide-heading'])
  assert(hasPageChanges([list],{[id]:before},{[id]:next}))
 }
 assert.equal(knowledgeListHeading({listEnglishLead:''}).listEnglishLead,'')
 assert.deepEqual(knowledgeListHeading({listEnglishTitle:{accent:''}}).listEnglishTitle,{before:'Take A ',accent:'',after:' Latest Articles'})
 const originalCopy=withDefaults.copy,title=knowledgeListEnglishTitle(originalCopy)
 assert.equal(title,'Take A Look At Our Latest Articles')
 assert.deepEqual(withKnowledgeListEnglishTitle(originalCopy,title),originalCopy,'Opening one title input cannot create pending changes')
 for(const text of ['Discover  Our Guides 廚房靈感','',' Take A Look At Our Latest Articles ']){
  const copy=withKnowledgeListEnglishTitle(originalCopy,text,originalCopy),next={...withDefaults,copy}
  assert.equal(knowledgeListEnglishTitle(copy),text,'Every entered character must be preserved')
  checkPageBody(guidePage,id,before,next,knowledgeListing.schema);validate(next,knowledgeListing.schema)
  const changes=pageChanges([list],[knowledgeListing],{[id]:before},{[id]:next})
  assert.deepEqual(changeImpacts(changes).map(target=>target.href),['/knowledge#kitchen-guide-heading'])
  const restored={...withDefaults,copy:withKnowledgeListEnglishTitle(copy,title,originalCopy)}
  assert.deepEqual(restored,withDefaults,'Restoring the input must restore all original title parts')
  assert(!hasPageChanges([list],{[id]:before},{[id]:restored}))
 }
 assert.deepEqual(withKnowledgeListEnglishTitle({},knowledgeListEnglishTitle({})),{},'Legacy default-only content must remain unchanged')
 const partial={listEnglishTitle:{accent:''}}
 assert.deepEqual(withKnowledgeListEnglishTitle(partial,knowledgeListEnglishTitle(partial)),partial,'Partial legacy values and explicit blanks must round-trip exactly')
 assert.equal(JSON.stringify(before),snapshot,'List heading fallbacks cannot overwrite original page data')
 console.log('PASS knowledge listing: one full-title input, immutable legacy segments, exact blank/space/Unicode edits and restoration, valid scoped writes and list-only impacts')
}

{
 const list=guideBlocks.find(b=>b.id===knowledgeListBlock),id=knowledgeListDocument,before=structuredClone(knowledgeListing.body)
 const source=docs.find(d=>d.id==='knowledge-articles').body,snapshot=JSON.stringify(source)
 const articles=publicContent('data-kitchenGuides',source).KITCHEN_GUIDE_ARTICLES,ids=articles.map(article=>article.id),articleSnapshot=JSON.stringify(articles),recommendations=structuredClone(knowledgeRelatedArticles(articles))
 const context={knowledgeListArticles:articles}
 assert.equal(blockImpacts(list,[],context).length,1,'The heading and selection affect one existing list page, without duplicate impact entries')
 assert(ids.length>1)
 assert.deepEqual(knowledgeListArticleIds(before,articles),ids)
 assert.deepEqual(knowledgeListArticles(articles,undefined),articles)
 assert.deepEqual(withKnowledgeListArticleIds(before,ids,before,articles),before,'Reading the current default cannot create a saved selection')
 for(const selected of [[ids[1]], [...ids].reverse(), []]){
  const next=withKnowledgeListArticleIds(before,selected,before,articles)
  checkPageBody(guidePage,id,before,next,knowledgeListing.schema);validate(next,knowledgeListing.schema)
  assert.deepEqual(knowledgeListArticles(articles,next.listArticleIds).map(a=>a.id),selected)
  const changes=pageChanges([list],[knowledgeListing],{[id]:before},{[id]:next},context)
  assert.equal(changes.length,1);assert.equal(changes[0].path,knowledgeListSelectionPath);assert.equal(changes[0].label,'列表頁文章清單')
  assert(changes[0].before.includes(articles[0].title),'Review must describe the existing default using actual article names')
  assert(selected.length?changes[0].after.includes(articles.find(a=>a.id===selected[0]).title):changes[0].after==='不顯示文章')
  assert.deepEqual(changeImpacts(changes).map(target=>target.href),['/knowledge#kitchen-guide-heading'])
  assert.deepEqual(withKnowledgeListArticleIds(next,ids,before,articles),before,'Restoring all original rows restores absence of the setting')
  assert.throws(()=>checkPageBody(pageEditors.find(p=>p.id==='home'),id,before,next,knowledgeListing.schema))
 }
 assert.deepEqual(knowledgeListArticles(articles,[ids[1],'missing',ids[1],ids[0]]).map(a=>a.id),[ids[1],ids[0]],'Unknown and duplicate IDs cannot create invalid or duplicate public cards')
 assert.deepEqual(knowledgeListArticles([],ids),[])
 assert.deepEqual(knowledgeListArticleIds({listArticleIds:[]},articles),[],'An intentional empty list cannot fall back to all articles')
 assert.throws(()=>validate({...before,listArticleIds:[ids[0],ids[0]]},knowledgeListing.schema),/重複/)
 assert.throws(()=>validate({...before,listArticleIds:[42]},knowledgeListing.schema),/格式錯誤/)
 assert.deepEqual(knowledgeRelatedArticles(articles),recommendations,'Other recommendations use the full original article source')
 assert.equal(JSON.stringify(articles),articleSnapshot)
 assert.equal(JSON.stringify(source),snapshot,'Selection cannot alter articles or their publication status')
 console.log('PASS knowledge list selection: default/no phantom writes, subset/order/empty, exact review titles and scope, duplicate validation, unavailable references and immutable articles')
}

{
 const originalBody={copy:{title:'unchanged'}},articles=[{id:'a',title:'文章 A'},{id:'b',title:'文章 B'},{id:'c',title:'文章 C'}],items=articles.map(a=>({...a,enabled:true})),snapshot=JSON.stringify({originalBody,articles,items})
 assert.deepEqual(toggleKnowledgeListArticle(['a','c'],'b',true),['a','c','b'])
 assert.deepEqual(toggleKnowledgeListArticle(['a','b'],'b',true),['a','b'])
 assert.deepEqual(toggleKnowledgeListArticle(['a','b'],'a',false),['b'])
 assert.deepEqual(toggleKnowledgeListArticle(['a','c'],'b',true,['a','b','c']),['a','b','c'],'Restoring an existing checkbox restores its former list position')
 assert.deepEqual(toggleKnowledgeListArticle(['b','c'],'a',true,['a','b','c']),['a','b','c'],'Restoring the original feature cannot silently move it to the sidebar')
 assert.deepEqual(featureKnowledgeListArticle(['a','b','c'],'c'),['c','a','b'])
 assert.deepEqual(featureKnowledgeListArticle(['a','b'],'unknown'),['a','b'])
 assert.deepEqual(restoreKnowledgeListArticle(['c','a'],['a','b','c'],'b'),['b','c','a'],'Restore this membership without reverting other rows’ order')
 assert.deepEqual(restoreKnowledgeListArticle(['a','b'],['a'],'b'),['a'])
 assert.deepEqual(restoreKnowledgeListArticle(['b','a'],['a','b'],'a'),['b','a'],'Cancelling an article cannot undo list ordering')
 const legacyDrafts=[...articles,{id:'old-draft',title:'既有草稿'}]
 assert(knowledgeListArticleIds({},legacyDrafts).includes('old-draft'),'Legacy unset selections preserve existing drafts’ implicit opt-in')
 assert.deepEqual(withKnowledgeListArticleIds({},['a','b','c'],{},legacyDrafts).listArticleIds,['a','b','c'],'Unchecking an existing draft creates an explicit exclusion before publish')
 const added=[...items,{id:'draft',title:'新草稿',enabled:true}]
 const frozen=withKnowledgeListItems(originalBody,items,added,{articles,originalBody,originalItems:items})
 assert.deepEqual(frozen.listArticleIds,['a','b','c'],'A new article must not become automatically selected on publish')
 assert.equal(hasNewKnowledgeArticles(added,items),true)
 const picked=withKnowledgeListArticleIds(frozen,['a','b','c','draft'],originalBody,articles,true)
 assert.deepEqual(picked.listArticleIds,['a','b','c','draft'])
 const deselected=withKnowledgeListArticleIds(picked,['a','b','c'],originalBody,articles,true)
 assert.deepEqual(deselected.listArticleIds,['a','b','c'],'Keep explicit defaults while a new unchecked draft exists')
 assert.deepEqual(withKnowledgeListItems(picked,added,items,{articles,originalBody,originalItems:items}),originalBody,'Cancelling the new article restores the absent legacy selection exactly')
 assert.equal(withKnowledgeListItems(originalBody,items,items.map(i=>({...i,title:'changed'})),{articles}),originalBody,'Ordinary edits do not create a selection')
 assert.deepEqual(withKnowledgeListItems({listArticleIds:['a','b','missing']},items,items.filter(i=>i.id!=='b'),{articles}).listArticleIds,['a','missing'])
 const curated={listArticleIds:['c','a']};assert.deepEqual(withKnowledgeListItems(curated,items,added,{articles,originalBody:curated,originalItems:items}),curated)
 assert.deepEqual(knowledgeListLayout(articles,['c','a','missing']),{featured:articles[2],sidebar:[articles[0]]})
 assert.deepEqual(knowledgeListLayout(articles,[]),{featured:undefined,sidebar:[]})
 assert.deepEqual(knowledgeListLayout(articles,['a']),{featured:articles[0],sidebar:[]})
 assert.equal(JSON.stringify({originalBody,articles,items}),snapshot)
 for(const path of ['../pages/knowledge/index.vue','../components/admin/AdminKnowledgeListPreview.vue'])assert((await readFile(new URL(path,import.meta.url),'utf8')).includes('knowledgeListLayout'))
 console.log('PASS article/list selection: single source, new draft opt-in, exact cancellation, orphan preservation, immutable publication data and featured excluded from sidebar')
}

{
 const component=await readFile(new URL('../components/admin/AdminKnowledgeListArticles.vue',import.meta.url),'utf8')
 const model=reactive({modelValue:undefined,articles:Array.from({length:8},(_,i)=>({id:'guide-'+i,title:'文章 '+i})),documentId:knowledgeListDocument,path:knowledgeListSelectionPath}),original=JSON.stringify(model.articles),issues=ref([])
 let emissions=0
 const context={ref,computed,watch,knowledgeListArticleIds,featureKnowledgeListArticle,useId:()=> 'knowledge-list-test',inject:()=>issues,defineProps:()=>model,defineEmits:()=>((_event,value)=>{emissions++;model.modelValue=value})}
 const scope=effectScope()
 try{
  const script=component.match(/<script setup[^>]*>([\s\S]*?)<\/script>/)[1].replace(/^import .*$/gm,'')+'\nthis.ui={ids,filtered,pages,page,search,feature,move,rows,fieldError,removeUnavailable,featuredId};'
  scope.run(()=>runInNewContext(ts.transpileModule(script,{compilerOptions:{target:ts.ScriptTarget.ES2022}}).outputText,context))
  const ui=context.ui
  assert.equal(emissions,0);assert.equal(ui.ids.value.length,8);assert.equal(ui.pages.value,2)
  model.modelValue=['guide-0','guide-2','guide-7'];assert.equal(ui.rows.value.length,3,'Only checked articles appear in list settings')
  ui.feature('guide-7');assert.equal(ui.ids.value.join(','),'guide-7,guide-0,guide-2')
  ui.move('guide-2',-1);assert.equal(ui.ids.value.join(','),'guide-7,guide-2,guide-0','Reorder the sidebar without changing the featured article')
  const calls=emissions;ui.move('guide-2',-1);ui.move('guide-7',1);ui.feature('guide-1');assert.equal(emissions,calls)
  ui.page.value=2;ui.search.value='文章 7';await nextTick();assert.equal(ui.filtered.value.length,1);assert.equal(ui.page.value,1)
  ui.move('guide-2',1);ui.feature('guide-0');assert.equal(emissions,calls,'Filtered results cannot reorder hidden selections')
  ui.search.value='沒有這篇';await nextTick();assert.equal(ui.filtered.value.length,0);assert.equal(ui.pages.value,1)
  ui.search.value='';model.modelValue=['missing','guide-0'];assert.equal(ui.rows.value[0].article,undefined);assert.equal(ui.featuredId.value,'guide-0')
  ui.removeUnavailable('missing');assert.equal(ui.ids.value.join(','),'guide-0');ui.removeUnavailable('guide-0');assert.equal(ui.ids.value.join(','),'guide-0')
  model.modelValue=[];assert.equal(ui.rows.value.length,0)
  model.modelValue=['guide-0'];model.articles[0].enabled=false;assert.equal(ui.featuredId.value,undefined)
  const beforeDisabled=emissions;ui.feature('guide-0');assert.equal(emissions,beforeDisabled)
  delete model.articles[0].enabled
  issues.value=[{documentId:knowledgeListDocument,path:knowledgeListSelectionPath,message:'完整清單錯誤'},{documentId:knowledgeListDocument,path:knowledgeListSelectionPath+'.0',message:'完整文章錯誤'},{documentId:'other',path:knowledgeListSelectionPath,message:'別頁錯誤'}]
  assert.equal(ui.fieldError.value,'完整清單錯誤；完整文章錯誤');assert.equal(JSON.stringify(model.articles),original)
 }finally{scope.stop()}
 assert(!component.includes('type="checkbox"'))
 const editor=await readFile(new URL('../components/admin/AdminPageEditor.vue',import.meta.url),'utf8')
 assert(editor.includes('#row-settings="{row}"'));assert(editor.includes('@cancel-related="restoreKnowledgeArticle"'))
 console.log('PASS selected-article layout editor: no initial emit, featured/remaining order separation, selected-only rows, search bounds, unavailable states and complete errors')
}

{
 const related=guideBlocks.find(b=>b.id===knowledgeRelatedBlock),doc=docs.find(d=>d.id===knowledgeRelatedDocument),id=doc.id,before=structuredClone(doc.body),snapshot=JSON.stringify(before),effective=effectiveKnowledgeRelatedBody(id,before)
 assert.equal(related.kind,'knowledge-related');assert.equal(related.href,knowledgeRelatedHref)
 assert.deepEqual(related.fields.map(f=>f.path),[...Object.keys(knowledgeRelatedFields).map(key=>'copy.'+key),'copy.moreDestination'])
 assert(related.fields.every(f=>!f.formGroup));assert(!guideShared.fields.some(f=>f.path==='copy.moreDestination'))
 assert.deepEqual(knowledgeRelatedHeading(before.copy),{relatedEnglishLabel:'Straight From The Newsroom',relatedChineseTitle:'廚房知識與靈感',relatedEnglishTitle:{first:'Take A Look',second:'At Our Latest',third:'Articles'},relatedButtonText:'更多廚房知識'})
 assert(!hasPageChanges([related],{[id]:before},{[id]:effective}));assert.deepEqual(pageChanges([related],[doc],{[id]:before},{[id]:effective}),[])
 assert.deepEqual(Object.values(related.fields.find(f=>f.path==='copy.relatedEnglishTitle').schema.fields).map(f=>f.label),['第一行文字','第二行文字','第三行文字'])
 for(const path of ['copy.relatedEnglishLabel','copy.relatedChineseTitle','copy.relatedEnglishTitle.first','copy.relatedEnglishTitle.second','copy.relatedEnglishTitle.third','copy.relatedButtonText']){
  const next=withValue(effective,path,'延伸閱讀驗收')
  checkPageBody(guidePage,id,before,next,doc.schema);validate(next,doc.schema)
  const changes=pageChanges([related],[doc],{[id]:before},{[id]:next})
  assert.equal(changes.length,1);assert.equal(changes[0].path,path);assert.equal(changes[0].before,valueAt(effective,path));assert.equal(changes[0].after,'延伸閱讀驗收')
  assert.deepEqual(changeImpacts(changes).map(target=>target.href),[knowledgeRelatedHref])
  assert(hasPageChanges([related],{[id]:before},{[id]:next}))
 }
 assert.equal(knowledgeRelatedHeading({relatedButtonText:''}).relatedButtonText,'')
 assert.deepEqual(knowledgeRelatedHeading({relatedEnglishTitle:{second:''}}).relatedEnglishTitle,{first:'Take A Look',second:'',third:'Articles'})
 for(const original of [undefined,'','https://example.test/knowledge']){
  const body={...before,copy:{...before.copy,moreDestination:original}}
  assert.equal(effectiveKnowledgeRelatedBody(id,body).copy.moreDestination,original)
 }
 const published=publicContent('data-kitchenGuides',seoBodies['knowledge-articles']).KITCHEN_GUIDE_ARTICLES
 const recommendations=knowledgeRelatedArticles(published)
 assert.deepEqual(recommendations.map(a=>a.id),published.filter(a=>a.id!=='systemcabinet').slice(0,2).map(a=>a.id));assert(recommendations.every(a=>a.categoryLabel==='廚房裝修指南'))
 assert.equal(JSON.stringify(before),snapshot,'Related footer fallbacks must not overwrite approved content')
 console.log('PASS related footer: dedicated editor and legacy alias, six editable text segments, exact original URL, no phantom defaults, valid isolated changes, precise impacts and original two-article recommendation rule')
}

const relabelledGuide=structuredClone(knowledgeListing.body)
relabelledGuide.copy.breadcrumbList='裝修指南測試'
checkPageBody(guidePage,knowledgeListing.id,knowledgeListing.body,relabelledGuide,knowledgeListing.schema)
validate(relabelledGuide,knowledgeListing.schema)
assert.deepEqual(changeImpacts([{documentId:knowledgeListing.id,path:'copy.breadcrumbList'}]).map(i=>i.href),['/knowledge#knowledge-breadcrumb','/knowledge/design/systemcabinet#knowledge-breadcrumb'])
assert.equal(searchResultLink({page:guidePage,block:guideArticles},{q:'系統櫃板材比較'}).query.block,'knowledge:系統櫃板材比較')
for(const [id,definitions] of Object.entries(remainingHomeHeadings)){
 const doc=docs.find(d=>d.id===id),snapshot=structuredClone(doc.body)
 const block=home.find(b=>b.fields.some(f=>f.documentId===id))
 const fields=Object.keys(definitions).map(key=>block.fields.find(f=>f.path==='copy.'+key))
 assert(fields.every(Boolean),'Every visible heading needs an editable field')
 assert.deepEqual(fields.map(f=>f.schema.sharedSetting?.sourceLabel||f.label),Object.values(definitions).map(f=>f.label))
 const original={[id]:doc.body},materialized={[id]:effectiveHomeHeadingBody(id,doc.body)}
 assert.equal(hasPageChanges(home,original,materialized),false,'Default values must not create changes')
 for(const [key,definition] of Object.entries(definitions)){
  const next={...doc.body,copy:{...doc.body.copy,[key]:'編輯 '+key}}
  const change=pageChanges(home,[doc],original,{[id]:next}).find(c=>c.path==='copy.'+key)
  assert.equal(change.before,definition.value)
  assert.equal(change.after,'編輯 '+key)
  assert.equal(change.impacts[0].href,id.endsWith('HomeGallery')?'/#gallery-heading':'/#contact')
  checkPageBody(pageEditors[0],id,doc.body,next,doc.schema)
  validate(next,doc.schema)
  assert.equal(homeRemainingHeading(id,{[key]:''})[key],'','Intentional blank must remain blank')
 }
 assert.deepEqual(doc.body,snapshot,'Reading defaults must preserve archived documents')
}
const promise=docs.find(d=>d.id==='view-components-home-HomeWhatWeDo'),promiseFields=home.find(b=>b.id==='home:品牌承諾').fields
for(const key of ['field1','field2']){
 assert(!promiseFields.some(f=>f.documentId===promise.id&&f.path==='copy.'+key))
 const modified={...promise.body,copy:{...promise.body.copy,[key]:'/decor/other.png'}}
 assert.throws(()=>checkPageBody(pageEditors[0],promise.id,promise.body,modified,promise.schema),/目前頁面以外/)
}
assert(promiseFields.some(f=>f.documentId===promise.id&&f.path==='copy.field8'&&f.schema.destination))
assert(promiseFields.some(f=>f.path==='images.asset_10b5a86c'))
assert.deepEqual(promiseFields.filter(f=>['copy.text3','copy.chineseTitle','copy.text4','copy.text5'].includes(f.path)).map(f=>f.label),['區塊英文標籤','區塊中文主標題','區塊英文主標題（第一段）','區塊英文主標題（第二段）'])
const promiseEdit={...promise.body,copy:{...promise.body.copy,chineseTitle:'品牌承諾驗收'}}
checkPageBody(pageEditors[0],promise.id,promise.body,promiseEdit,promise.schema)
validate(promiseEdit,promise.schema)
assert.equal(pageChanges(home,[promise],{[promise.id]:promise.body},{[promise.id]:promiseEdit}).find(change=>change.path==='copy.chineseTitle').before,'品牌承諾')
const inspiration=workbenchBlocks('inspiration',pageBlocks(pageEditors.find(p=>p.id==='inspiration'),docs))
assert.deepEqual(inspiration.filter(b=>!b.secondary).map(b=>b.name),['主視覺標題','麵包屑編輯設定','案例管理','頁面共用設定'])
const inspirationShared=inspiration.find(b=>b.name==='頁面共用設定')
const inspirationBreadcrumb=inspiration.find(b=>b.preview==='inspiration-breadcrumb')
assert(!inspirationShared.fields.some(f=>['cmsSettings','seo'].includes(f.path)))
assert.equal(inspiration.find(b=>b.secondary&&b.name==='顯示與搜尋設定').fields.length,2)
assert.deepEqual(inspirationBreadcrumb.fields.map(f=>f.path),['copy.breadcrumbHome','copy.breadcrumbList','copy.breadcrumbDetail'])
const breadcrumbDocument=docs.find(d=>d.id==='view-pages-design-inspiration-index')
assert(!Object.hasOwn(breadcrumbDocument.body.copy,'breadcrumbHome'),'Older data must work without a migration')
const breadcrumbEdit=structuredClone(breadcrumbDocument.body)
breadcrumbEdit.copy.breadcrumbHome='網站首頁'
checkPageBody(pageEditors.find(p=>p.id==='inspiration'),breadcrumbDocument.id,breadcrumbDocument.body,breadcrumbEdit,breadcrumbDocument.schema)
validate(breadcrumbEdit,breadcrumbDocument.schema)
assert.deepEqual(changeImpacts([{documentId:breadcrumbDocument.id,path:'copy.breadcrumbHome'}],{caseDetailRoute:'/design-inspiration/sample'}).map(i=>i.href),['/design-inspiration#design-inspiration-breadcrumb','/design-inspiration/sample#design-inspiration-breadcrumb'])
assert.deepEqual(changeImpacts([{documentId:breadcrumbDocument.id,path:'copy.breadcrumbDetail'}],{caseDetailRoute:'/design-inspiration/sample'}).map(i=>i.href),['/design-inspiration/sample#design-inspiration-breadcrumb'])
assert.deepEqual(inspiration.filter(b=>b.preview==='inspiration-cases').flatMap(b=>b.fields.map(f=>f.documentId)),['custom-cases'])
for(const old of ['案例內容','案例管理與顯示排序','案例顯示與順序','案例列表','列表標題與按鈕','整頁共用文字','案例篩選列','搜尋結果提示','案例卡片按鈕','無符合案例提示','案例內頁文字'])assert(inspiration.some(b=>b.aliases.includes('inspiration:'+old)))
for(const i of Array.from({length:11},(_,i)=>i+1))assert.equal(inspiration.flatMap(b=>b.fields).filter(f=>f.documentId==='view-pages-design-inspiration-index'&&f.path==='copy.text'+i).length,1)
const filterFields=inspirationShared.fields.filter(f=>f.formGroup==='案例篩選列')
assert.deepEqual(filterFields.filter(f=>f.schema.advanced).map(f=>f.path),['copy.text2','copy.text3','copy.text4'])
assert.equal(filterFields.find(f=>f.path==='copy.text5').schema.advanced,undefined)
assert(inspirationShared.fields.filter(f=>f.formGroup==='搜尋結果提示').every(f=>f.schema.advanced&&f.schema.readingGroup==='搜尋結果'))
assert.deepEqual(inspirationShared.fields.filter(f=>f.formGroup==='案例卡片按鈕').map(f=>f.path),['copy.text8'])
const cataloguePage=pageEditors.find(p=>p.id==='series-catalogue'),catalogueBlocks=pageBlocks(cataloguePage,docs)
assert.deepEqual(catalogueBlocks.filter(b=>!b.secondary).map(b=>b.name),['主視覺標題','麵包屑編輯設定','型錄管理'])
const [catalogueHero,catalogueTrail,catalogueList]=catalogueBlocks
assert(catalogueHero.aliases.includes('series-catalogue:頁面最上方'))
assert(catalogueList.aliases.includes('series-catalogue:型錄封面與下載'))
assert.equal(catalogueList.hint,'管理型錄封面、預覽與下載檔案')
assert(catalogueList.fields.some(f=>f.documentId==='data-catalogues'&&f.path==='KITCHEN_CATALOGUES'))
assert.deepEqual(catalogueTrail.fields.map(f=>f.path),['copy.breadcrumbHome','copy.breadcrumbList'])
const catalogueCopy=docs.find(d=>d.id==='view-pages-catalogues-kitchenware-catalog')
const catalogueCopyEdit={...catalogueCopy.body,copy:{...catalogueCopy.body.copy,breadcrumbList:'系列型錄'}}
checkPageBody(cataloguePage,catalogueCopy.id,catalogueCopy.body,catalogueCopyEdit,catalogueCopy.schema)
validate(catalogueCopyEdit,catalogueCopy.schema)
assert.deepEqual(changeImpacts([{documentId:catalogueCopy.id,path:'copy.breadcrumbList'}]).map(i=>i.href),[catalogueTrail.href])
for(const id of ['series-catalogue','product-catalogue','builder-catalogues']){
 const block=id==='series-catalogue'?catalogueList:pageBlocks(pageEditors.find(p=>p.id===id),docs).find(b=>b.name==='型錄管理')
 assert.equal(block.fields.find(f=>f.path==='copy.text2')?.schema.readingGroup,'型錄區塊')
 assert(block.fields.find(f=>f.path==='copy.text2')?.schema.advanced)
 assert(block.fields.some(f=>sourceFieldLabel(f)==='下載按鈕文字'&&!f.schema.advanced))
}
const builderCataloguePage=pageEditors.find(p=>p.id==='builder-catalogues')
const productCataloguePage=pageEditors.find(p=>p.id==='product-catalogue')
const [productHero,productTrail,productCards,productCare]=pageBlocks(productCataloguePage,docs)
assert.deepEqual([productHero.name,productTrail.name,productCards.name,productCare.name],['主視覺標題','麵包屑編輯設定','型錄管理','清潔與保養問答'])
const productDoc=docs.find(d=>d.id===productCatalogueDocument)
const productEdit={...productDoc.body,copy:{...productDoc.body.copy,careChineseTitle:'我的選購指南',kitchenwareTitle:'配備型錄測試'}}
validate(productEdit,productDoc.schema)
checkPageBody(productCataloguePage,productDoc.id,productDoc.body,productEdit,productDoc.schema)
assert(productCare.fields.some(f=>f.path==='copy.careChineseTitle'&&sourceFieldLabel(f)===headingFieldLabel(productCatalogueFields.careChineseTitle.label)))
assert.equal(productCatalogueText(productDoc.body.copy,'careChineseTitle'),'廚房選購指南')
{
 const original=structuredClone(productCare.fields)
 const groups=groupProductCareTitle(productCare.fields)
 const title=groups.find(f=>f.titleLines)
 assert.equal(groups.length,original.length-3)
 assert.deepEqual(title.titleLines.map(f=>f.path),['copy.careEnglishStart','copy.careEnglishAccent','copy.careEnglishMiddle','copy.careEnglishEnd'])
 assert.deepEqual(title.titleLines.map(f=>f.schema.label),['第一行文字','第二行文字','第三行文字','第四行文字'])
 assert(title.titleLines.every(f=>f.schema.singleLine&&!f.schema.help))
 assert.deepEqual(title.titleLines.map(f=>pageFieldValue({[productDoc.id]:productDoc.body},f)),['Clear','Answers','To Your','Questions'])
 for(const line of title.titleLines){
  const next=withValue(productDoc.body,line.path,'Custom Text')
  validate(next,productDoc.schema)
  checkPageBody(productCataloguePage,productDoc.id,productDoc.body,next,productDoc.schema)
  const changes=pageChanges([productCare],[productDoc],{[productDoc.id]:productDoc.body},{[productDoc.id]:next})
  assert.deepEqual(changes.map(c=>c.path),[line.path])
  assert.equal(changes[0].label,'區塊英文主標題（'+line.schema.label+'）')
  assert.deepEqual(changeImpacts(changes).map(i=>i.href),[productCare.href])
 }
 assert.deepEqual(productCare.fields,original)
 assert.equal(groupProductCareTitle(productCards.fields),productCards.fields)
}
assert.equal(productCatalogueTitle({id:'kitchenware-2026',title:'推薦卡片名稱'},productEdit.copy),'配備型錄測試')
assert.deepEqual(changeImpacts([{documentId:productDoc.id,path:'copy.careChineseTitle'}]).map(i=>i.href),[productCare.href])
assert.equal(cataloguePreviewHref('/media/4c8ad00e-af11-43b1-856c-a49569fe3681'),'/media/4c8ad00e-af11-43b1-856c-a49569fe3681?preview=1')
assert.equal(cataloguePreviewHref('https://example.test/file.pdf'),'https://example.test/file.pdf')
{
 const id='data-productCatalogues',original=structuredClone(seed.find(doc=>doc.id===id).data)
 const equipment=original.PRODUCT_CATALOGUES.find(item=>item.id==='kitchenware-2026')
 const retired='https://www.sakura-kitchenlife.com.tw/uploads/files/shares/Catalogue/2026_kitchenware_DM_0730.pdf'
 equipment.pdfUrl=retired
 const before=structuredClone(original),current=publicContent(id,original)
 assert.deepEqual(original,before,'預覽不得修改草稿')
 const pdfUrl=current.PRODUCT_CATALOGUES.find(item=>item.id===equipment.id).pdfUrl
 assert.equal(pdfUrl,'/section-2/catalogues/catalog/files/kitchenware-2026-20260930.pdf')
 assert.equal(createHash('sha256').update(await readFile(new URL('../../public'+pdfUrl,import.meta.url))).digest('hex'),'7a9ae10cf562c07ff438c15dead5e94b9f2f424ae65cfb94b625a8205d5d0596','配備型錄必須與 2026 年 9 月 30 日官網公開版一致')
 equipment.pdfUrl=pdfUrl
 assert.deepEqual(current,original,'只替換已失效的配備型錄網址')
 for(const url of [pdfUrl,'/media/4c8ad00e-af11-43b1-856c-a49569fe3681','https://www.sakura-kitchenlife.com.tw/replacement.pdf']){
  equipment.pdfUrl=url
  assert.deepEqual(publicContent(id,original),original,'保留已更新的型錄網址')
 }
 equipment.id='another-catalogue'
 equipment.pdfUrl=retired
 assert.deepEqual(publicContent(id,original),original,'不更動其他型錄')
}
const [builderCatalogueHero,builderCatalogueTrail,builderCatalogueCards]=pageBlocks(builderCataloguePage,docs)
assert.deepEqual([builderCatalogueHero.name,builderCatalogueTrail.name,builderCatalogueCards.name],['主視覺標題','麵包屑編輯設定','型錄管理'])
assert(builderCatalogueCards.aliases.includes('builder-catalogues:型錄封面與下載'))
assert.equal(builderCatalogueCards.hint,'管理型錄封面、預覽與下載檔案')
assert.deepEqual(builderCatalogueTrail.fields.map(f=>f.path),['copy.breadcrumbHome','copy.breadcrumbParent','copy.breadcrumbList'])
const builderCatalogueDoc=docs.find(doc=>doc.id==='view-pages-builders-catalogues')
const builderTrailEdit={...builderCatalogueDoc.body,copy:{...builderCatalogueDoc.body.copy,breadcrumbParent:' 建商合作 ',breadcrumbList:' '}}
assert.deepEqual(builderCatalogueBreadcrumb(builderTrailEdit.copy),{breadcrumbHome:'首頁',breadcrumbParent:'建商合作',breadcrumbList:'建商專區型錄'})
validate(builderTrailEdit,builderCatalogueDoc.schema)
checkPageBody(builderCataloguePage,builderCatalogueDoc.id,builderCatalogueDoc.body,builderTrailEdit,builderCatalogueDoc.schema)
assert.deepEqual(changeImpacts([{documentId:builderCatalogueDoc.id,path:'copy.breadcrumbParent'}]).map(i=>i.href),[builderCatalogueTrail.href])
const builderNoticeEdit={...builderCatalogueDoc.body,copy:{...builderCatalogueDoc.body.copy,noticeFirst:' 供工程專案選用。 ',noticeSecond:' '}}
const noticePaths=Object.keys(builderCatalogueNoticeFields).map(key=>'copy.'+key)
assert.deepEqual(builderCatalogueCards.fields.filter(f=>noticePaths.includes(f.path)&&!f.schema.advanced).map(f=>f.path),noticePaths)
validate(builderNoticeEdit,builderCatalogueDoc.schema)
checkPageBody(builderCataloguePage,builderCatalogueDoc.id,builderCatalogueDoc.body,builderNoticeEdit,builderCatalogueDoc.schema)
const builderNoticeChanges=pageChanges([builderCatalogueCards],[builderCatalogueDoc],{[builderCatalogueDoc.id]:builderCatalogueDoc.body},{[builderCatalogueDoc.id]:builderNoticeEdit})
assert.equal(builderNoticeChanges.find(c=>c.path==='copy.noticeFirst').before,builderCatalogueNoticeFields.noticeFirst.fallback)
assert.equal(builderNoticeChanges.find(c=>c.path==='copy.noticeFirst').after,'供工程專案選用。')
assert.equal(builderCatalogueNotice(builderNoticeEdit.copy,'noticeSecond'),builderCatalogueNoticeFields.noticeSecond.fallback)
assert.deepEqual(changeImpacts(builderNoticeChanges).map(i=>i.href),['/builders/catalogues#builder-catalogue-notice-first','/builders/catalogues#builder-catalogue-notice-second'])
const builderSeriesBlocks=pageBlocks(pageEditors.find(p=>p.id==='builder-series'),docs)
assert.deepEqual(builderSeriesBlocks.filter(b=>!b.secondary).map(b=>b.name),['主視覺標題','品牌承諾導覽卡片','品牌優勢','品牌系列'])
assert(builderSeriesBlocks[0].aliases.includes('builder-series:頁面最上方'))
assert(builderSeriesBlocks[0].fields.find(f=>f.path==='copy.field4').schema.previewTone==='dark')
const identity=pageBlocks(pageEditors.find(p=>p.id==='about'),docs).find(b=>b.name==='專屬品牌識別')
assert(!identity.fields.some(f=>f.path==='copy.field10'),'Fixed modal placement is not an editable field')
const previewBodies=Object.fromEntries(docs.map(d=>[d.id,structuredClone(d.body)])),presentation={heroImage:'/hero.jpg',cases:[{title:'真實案例',image:'/case.jpg'}]},serialized=JSON.stringify(presentation)
const menu=workbenchBlocks('menu',pageBlocks(pageEditors.find(p=>p.id==='menu'),docs))
assert.deepEqual(menu.slice(0,3).map(b=>b.name),['左側主導覽','右側主導覽','桌機品牌標誌'])
assert(menu[0].aliases.includes('menu:左側主選單')&&menu[0].aliases.includes('menu:展開選單中的型錄入口'))
assert.deepEqual(menu[0].fields.map(f=>f.path),['leftNav','copy.text2','copy.field1','copy.text3','copy.text4','copy.text5','copy.text6','copy.text8','copy.text16','copy.text17'])
const header=previewBodies['view-components-SiteHeader']
assert(menu.some(b=>b.name==='手機選單文字'&&b.fields.some(f=>f.path==='copy.field19')))
assert.equal(pagePositionContent(menu[0],previewBodies,{}, {value:header.leftNav.find(i=>i.mega)}).buttons[0].value,header.copy.text2)
assert.equal(pagePositionContent(menu[0],previewBodies,{}, {value:header.leftNav.find(i=>!i.mega)}).buttons.length,0)
const heroSchema=home.find(b=>b.id==='home:主視覺輪播').fields.find(f=>f.path==='slides').schema
assert.equal(heroSchema.label,'輪播內容');assert.equal(heroSchema.searchLabel,'搜尋輪播名稱')
const heroBefore=JSON.stringify(previewBodies),heroSelected={documentId:'view-components-home-HomeHero',path:'slides',index:1,value:{image:'/selected-home.webp',title:'所選輪播',description:'目前的介紹',mobileImage:'/mobile-home.webp',desktopFocusX:20}}
const heroScene=homeHeroPosition(previewBodies,heroSelected)
assert.equal(heroScene.slide.title,'所選輪播');assert.equal(heroScene.slide.image,'/selected-home.webp');assert.equal(heroScene.slide.mobileImage,'/mobile-home.webp');assert.equal(heroScene.slide.desktopFocusX,20);assert.equal(heroScene.pan,'4%')
assert.equal(homeHeroPosition(previewBodies).slide.title,previewBodies['view-components-home-HomeHero'].slides[0].title);assert.equal(homeHeroPosition(previewBodies).pan,'-4%');assert.equal(homeHeroPosition({}).slide,undefined)
assert.equal(homeHeroPosition(previewBodies,{documentId:'other',value:{title:'無關內容'}}).slide.title,previewBodies['view-components-home-HomeHero'].slides[0].title);assert.equal(JSON.stringify(previewBodies),heroBefore,'Home position views cannot modify shared content')
assert(homeHeroPosition(previewBodies).styles.length);assert.equal(homeHeroPosition({'view-components-home-HomeStyleMarquee':{styles:[{}],cmsSettings:{visible:false}}}).styles.length,0)
const heroCommon=home.find(b=>b.id==='home:主視覺輪播').fields
assert.equal(heroCommon.find(f=>f.path==='copy.text8').label,'滑過時按鈕文字（第一行）');assert(heroCommon.filter(f=>/^copy.field[1-4]$/.test(f.path)).every(f=>f.schema.advanced))
previewBodies['view-pages-design-inspiration-index'].copy.text5='套用篩選';previewBodies['view-pages-design-inspiration-index'].copy.text9='沒有符合的案例'
{
 assert.deepEqual(caseSources,['門市案例','自建案例','系統同步'])
 assert.deepEqual(caseSources.map(caseSourceDisplayLabel),['門市案例','本後台新增','外部系統同步'])
 assert.equal(caseSourceDisplayLabel('來源案例'),'外部系統同步')
 const library=[{slug:'store-x',store:'門市甲',title:'門市作品',image:'/store.jpg',route:'/gallery/store-x',source:'門市案例'},{slug:'cloud-x',title:'同步作品',image:'/cloud.jpg',route:'/design-inspiration/cloud-x',source:'來源案例'},{slug:'removed',title:'待刪除案例',route:'/design-inspiration/removed',source:'自建案例'}]
 const custom=[{key:'draft',index:4,value:{id:'draft',title:'草稿作品',cover:'/draft.jpg',enabled:false}}],original=JSON.stringify({library,custom})
 const rows=caseManagementRows(library,custom)
 assert.equal(rows.length,4);assert.equal(rows.find(r=>r.slug==='draft').customRow.index,4)
 assert.equal(rows.find(r=>r.slug==='removed').draftRemoved,true)
 assert.equal(caseManagementRows([],[],[{id:'newly-published',title:'剛刊登的案例',enabled:true},{id:'hidden',enabled:false}])[0].draftRemoved,true,'Published custom records remain listed when removed from the current draft before reloading the page')
 assert.equal(filterCaseManagement(rows,'系統同步','同步').length,1)
 assert.equal(filterCaseManagement(rows,'門市案例','門市甲')[0].slug,'store-x')
 assert.equal(filterCaseManagement(rows,'自建案例').length,2)
 const link=storeCaseManagementLink(rows[0],{q:'舊搜尋',item:'old',list:'old',casePage:'99'},{source:'門市案例',search:'門市甲',page:2})
 assert.equal(link.query.sitePage,'store-cases');assert.equal(link.query.block,'store-cases:案例管理');assert.equal(link.query.list,'data-storeCases:storeCases');assert.equal(link.query.item,'store-x')
 assert.deepEqual(caseManagementReturn(link.query),{path:'/admin/content',query:{section:'design',sitePage:'inspiration',block:'inspiration:案例管理',caseSource:'門市案例',caseQuery:'門市甲',casePage:'2'}})
 assert.equal(storeCaseManagementLink(rows.find(r=>r.source==='系統同步')),undefined)
 assert.equal(caseManagementReturn({returnToCases:'https://evil.invalid'}),undefined)
 assert.equal(caseManagementReturn({returnToCases:'1',caseSource:'invalid',casePage:'-1'}).query.casePage,undefined)
 const selected=rows.find(r=>r.source==='系統同步')
 assert.equal(inspirationPosition({}, {cases:library.slice(0,1)}, {caption:selected.title,source:selected.source,image:selected.image,value:{id:selected.slug}}).cases[0].source,'系統同步')
 assert.equal(JSON.stringify({library,custom}),original,'Combining cases must never copy external records into the custom document')
}
const samplePosition=inspirationPosition(previewBodies,presentation)
assert.equal(samplePosition.copy.text5,'套用篩選');assert.equal(samplePosition.copy.text9,'沒有符合的案例');assert.equal(samplePosition.cases[0].title,'真實案例')
assert.equal(inspirationPosition(previewBodies,presentation,{caption:'正在編輯',image:'/selected.jpg'}).cases[0].image,'/selected.jpg');assert.equal(JSON.stringify(presentation),serialized,'The schematic cannot mutate published case samples')
const publishedCase={slug:'case-1',title:'已發布標題',source:'自建案例',image:'/published.jpg'}
const selectedCase={caption:'修改中的標題',image:'/selected.jpg',value:{id:'case-1',description:'修改中的介紹',enabled:false}}
const caseCards=inspirationPosition(previewBodies,{cases:[publishedCase,{slug:'store-1',source:'門市案例'}]},selectedCase).cases
assert.deepEqual(caseCards.map(c=>[c.slug,c.source]),[['case-1','自建案例'],['store-1','門市案例']])
assert.equal(caseCards[0].description,'修改中的介紹')
assert.equal(caseCards[0].enabled,false)

const builders=workbenchBlocks('builders',pageBlocks(pageEditors.find(p=>p.id==='builders'),docs)),builderHero=builders[0]
assert.equal(builderHero.id,'builders:主視覺標題')
assert(builderHero.aliases.includes('builders:頁面最上方'))
assert.equal(builderHero.href,'/builders#builders-title')
assert(builderHero.fields.some(f=>f.documentId==='data-builders'&&f.path==='BUILDER_APPOINTMENT_HASH'))
assert(!builders.some(block=>block.id==='builders:頁面最上方'))
assert(builderHero.fields.some(f=>f.path==='copy.field6'),'Builder hero image must be beside its heading, not in brand information')
previewBodies['view-pages-builders-index'].copy.text2='目前輸入的建商標題';previewBodies['view-pages-builders-index'].copy.field6='/changed-builder.webp'
const builderScene=pagePositionContent(builderHero,previewBodies,{heroImage:'/published-builder.webp'})
assert(builderScene.text.some(t=>t.value==='目前輸入的建商標題'));assert.equal(builderScene.image,'/changed-builder.webp');assert.equal(builderScene.heroImage,'/changed-builder.webp')
const builderBrand=builders.find(b=>b.name==='廚房品牌介紹')
assert.equal(builderBrand.href,'/builders#builders-team-title')
assert.equal(builderBrand.kind,'builders-brand-intro')
assert.equal(builderBrand.fields.find(f=>f.path==='copy.text9').label,'區塊中文主標題')
const brandScene=pagePositionContent(builderBrand,previewBodies)
assert.deepEqual(brandScene.heading.map(f=>f.path),['copy.text9','copy.brandEnglishLabel','copy.brandEnglishTitleFirst','copy.brandEnglishTitleSecond'])
assert.equal(brandScene.mappedImage,previewBodies['data-builders'].builderProjectCards[0].image)
const iCare=builders.find(b=>b.id==='builders:SAKURA iCare')
assert(iCare.aliases.includes('builders:售後服務'))
assert.equal(iCare.href,'/builders#builders-icare')
assert.deepEqual(iCare.fields.filter(f=>!f.schema.advanced).map(f=>f.path),['copy.field28'])
assert.equal(iCare.fields.find(f=>f.path==='copy.field29').schema.imageReading,true)
const iCareScene=pagePositionContent(iCare,previewBodies)
const iCareCopy=previewBodies['view-pages-builders-index'].copy
assert.equal(iCareScene.image,iCareCopy.field28)
assert.equal(iCareScene.texts.length,0)
assert.deepEqual(iCareScene.auxiliary.map(f=>[f.path,f.value]),[['copy.text24',iCareCopy.text24],['copy.field29',iCareCopy.field29]])
assert.deepEqual(changeImpacts(iCare.fields).map(i=>i.href),['/builders#builders-icare','/builders#builders-icare-image'])
const strengthsBlock=builders.find(b=>b.id==='builders:智能整合')
const strengthsDocument=docs.find(d=>d.id===builderStrengthsDocument)
const strengthsPage=pageEditors.find(p=>p.id==='builders')
const originalStrengths=strengthsDocument.body
const appointmentBlock=builders.find(b=>b.id==='builders:品牌館資訊與預約')
assert(appointmentBlock.aliases.includes('builders:聯繫與參觀預約'))
assert.equal(appointmentBlock.href,'/builders#appointment')
assert.deepEqual(appointmentBlock.fields.slice(0,5).map(f=>f.path),['copy.text33',...Object.keys(builderAppointmentHeadingFields).map(key=>'copy.'+key)])
const originalAppointment=builderAppointmentHeading(originalStrengths.copy)
assert.deepEqual(originalAppointment,{eyebrow:'Explore Our',chinese:'櫻花集團品牌館',firstText:'The Art ',firstAccent:'Of',secondAccent:'Kitchen',secondText:' Showrooms'})
const appointmentEdit=structuredClone(originalStrengths)
appointmentEdit.copy.appointmentChineseTitle='品牌館標題驗收'
appointmentEdit.copy.appointmentEnglishTitleFirst='  '
validate(appointmentEdit,strengthsDocument.schema)
checkPageBody(strengthsPage,strengthsDocument.id,originalStrengths,appointmentEdit,strengthsDocument.schema)
assert.deepEqual(builderAppointmentHeading(appointmentEdit.copy),{...originalAppointment,chinese:'品牌館標題驗收'})
const appointmentChanges=pageChanges(builders,[strengthsDocument],{[strengthsDocument.id]:originalStrengths},{[strengthsDocument.id]:appointmentEdit})
assert(appointmentChanges.some(change=>change.path==='copy.appointmentChineseTitle'&&change.before===originalAppointment.chinese&&change.impacts[0].href==='/builders#builders-appointment-chinese-title'))
assert(strengthsBlock.aliases.includes('builders:建商實力'))
assert.equal(strengthsBlock.href,'/builders#builders-capability-title')
assert.deepEqual(strengthsBlock.fields.map(f=>f.path),['strengths',...Object.keys(builderStrengthsCopy()).map(key=>'copy.'+key)])
const strengthEdit=structuredClone(originalStrengths)
strengthEdit.copy.strengthsChineseTitle='智能整合自訂標題'
assert.equal(builderStrengthsCopy({strengthsChineseTitle:'  '}).strengthsChineseTitle,'智能整合，打造建築新價值')
assert.equal(builderStrengthsCopy(strengthEdit.copy).strengthsChineseTitle,'智能整合自訂標題')
validate(originalStrengths,strengthsDocument.schema)
validate(strengthEdit,strengthsDocument.schema)
checkPageBody(strengthsPage,builderStrengthsDocument,originalStrengths,strengthEdit,strengthsDocument.schema)
const edits=pageChanges(builders,[strengthsDocument],{[builderStrengthsDocument]:originalStrengths},{[builderStrengthsDocument]:strengthEdit})
assert.deepEqual(edits.map(e=>[e.location,e.label,e.before,e.after,e.impacts[0].href]),[['智能整合','區塊中文主標題','智能整合，打造建築新價值','智能整合自訂標題','/builders#builders-strengths-chinese-title']])
const badBuilder=structuredClone(previewBodies['view-pages-builders-index']);badBuilder.copy.text2=42
const builderSchema=docs.find(d=>d.id==='view-pages-builders-index').schema
assert.throws(()=>validate(badBuilder,builderSchema),e=>{const issue=readableError(e,'view-pages-builders-index',editingSchema(builderSchema,'view-pages-builders-index'),badBuilder);assert.equal(issue.fieldErrors[0].path,'copy.text2');assert.match(issue.message,/區塊中文主標題（第一段）/);return true})
const franchise=workbenchBlocks('franchise',pageBlocks(pageEditors.find(p=>p.id==='franchise'),docs))
{
 const formPage=pageEditors.find(p=>p.id==='franchise-form')
 const block=pageBlocks(formPage,docs).find(b=>b.kind==='franchise-application')
 assert.equal(block.name,'加盟申請表單')
 assert(block.aliases.includes('franchise-form:申請表單上方'))
 assert.equal(block.href,'/franchising/form#franchise-application-title')
 assert.deepEqual(block.fields.slice(0,2).map(sourceFieldLabel),['區塊英文標籤','區塊中文主標題'])
 const copy=previewBodies['view-pages-franchising-form'].copy
 const scene=pagePositionContent(block,previewBodies)
 assert.equal(scene.heading.find(f=>f.path==='copy.text2').value,copy.text2)
 assert.deepEqual(scene.buttons.map(f=>f.value),[copy.text5])
 assert.equal(scene.destination.value,copy.field4)
}
{
 const page=pageEditors.find(p=>p.id==='franchise'),block=franchise.find(b=>b.kind==='franchise-news')
 const body=structuredClone(newsDoc.body),draft=structuredClone(body),unrelated=body.items.findIndex(i=>!franchiseNewsIds.includes(i.id))
 const article=draft.items.find(i=>i.id===franchiseNewsIds[0])
 assert(!page.unpublishIds.includes(newsDoc.id))
 assert.equal(block.href,'/franchising/intro#franchise-news-title')
 assert.deepEqual(block.fields.map(f=>f.path).sort(),['copy.field62','copy.text58','copy.text63','items',...Object.keys(franchiseNewsHeadingFields).filter(k=>k!=='text58').map(k=>'copy.'+k)].sort())
 const items=pageSearchItems(block,{[newsDoc.id]:body})
 assert.deepEqual(items.map(i=>i.key).sort(),franchiseNewsIds.slice().sort())
 const publishedIds=franchiseNewsIds.filter(id=>body.items.some(i=>i.id===id&&i.enabled))
 assert.deepEqual(pagePositionContent(block,{[newsDoc.id]:body}).items.map(i=>i.id),publishedIds)
 article.summary.title='加盟文章草稿'
 checkPageBody(page,newsDoc.id,body,draft,newsDoc.schema)
 assert.equal(pagePositionContent(block,{[newsDoc.id]:draft}).items[0].title,article.summary.title)
 const outOfScope=structuredClone(draft)
 outOfScope.items[unrelated].summary.title='其他文章草稿'
 assert.throws(()=>checkPageBody(page,newsDoc.id,draft,outOfScope,newsDoc.schema),/只可修改官網引用的加盟文章/)
 assert.throws(()=>checkPageBody(page,newsDoc.id,body,{items:draft.items.toReversed()},newsDoc.schema),/只可修改官網引用的加盟文章/)
 assert(!hasPageChanges(franchise,{[newsDoc.id]:draft},{[newsDoc.id]:outOfScope}))
 const review=publishReview(franchise,[{...newsDoc,body:outOfScope,publishedBody:body}],{[newsDoc.id]:outOfScope})
 assert(review.saved.some(c=>c.after==='其他文章草稿'&&c.blockId!==block.id))
}
const downloadEntry=franchise.find(b=>b.name==='加盟資料下載入口')
assert(downloadEntry.fields.some(f=>f.path==='copy.field53'))
assert(downloadEntry.aliases.includes('franchise:加盟資料下載'))
assert.equal(downloadEntry.href,'/franchising/intro#franchise-faq-title')
const downloadPage=pageEditors.find(p=>p.id==='franchise-download')
const downloadBlocks=workbenchBlocks('franchise-download',pageBlocks(downloadPage,docs))
const downloadHero=downloadBlocks.find(b=>b.name==='主視覺標題')
const downloadDocument=downloadBlocks.find(b=>b.kind==='franchise-download-document')
const downloadCatalogue=downloadBlocks.find(b=>b.name==='型錄管理')
const downloadBreadcrumb=downloadBlocks.find(b=>b.name==='麵包屑編輯設定')
assert.deepEqual(downloadBlocks.filter(b=>!b.secondary).map(b=>b.name),['主視覺標題','麵包屑編輯設定','型錄管理','區塊共用設定'])
assert(downloadHero.aliases.includes('franchise-download:頁面最上方'))
assert.equal(downloadHero.href,'/franchising/download#franchise-download-title')
assert.deepEqual(downloadHero.fields.filter(f=>f.path.startsWith('copy.text')).map(f=>[f.path,f.label]),[['copy.text3','區塊英文標籤'],['copy.text4','區塊英文主標題']])
assert.equal(pagePositionContent(downloadHero,previewBodies).image,previewBodies['view-pages-franchising-download'].copy.field1)
assert(downloadDocument.aliases.includes('franchise-download:加盟簡介與檔案'))
assert(['加盟簡介與下載按鈕','型錄載入提示','頁面底部返回按鈕'].every(name=>downloadDocument.aliases.includes('franchise-download:'+name)))
assert.equal(downloadDocument.href,'/franchising/download#franchise-document-title')
assert.deepEqual(downloadDocument.fields.slice(0,2).map(f=>[f.path,sourceFieldLabel(f)]),[['copy.text5','中文主標題（第一行）'],['copy.text6','中文主標題（第二行）']])
assert.deepEqual(downloadCatalogue.fields.map(f=>f.path),['brochurePages','FRANCHISE_BROCHURE_URL'])
assert(downloadCatalogue.aliases.includes('franchise-download:型錄預覽圖片'))
assert.equal(downloadCatalogue.href,'/franchising/download#franchise-catalogue-preview')
assert.equal(downloadBreadcrumb.href,'/franchising/download#franchise-download-breadcrumb')
assert.deepEqual(downloadBreadcrumb.fields.map(f=>f.path),['copy.breadcrumbHome','copy.breadcrumbParent','copy.breadcrumbList'])
assert.deepEqual(franchiseDownloadBreadcrumb({breadcrumbHome:' ',breadcrumbParent:' 合作專區 ',breadcrumbList:''}),{breadcrumbHome:'首頁',breadcrumbParent:'合作專區',breadcrumbList:'加盟資料下載'})
{
 const doc=docs.find(d=>d.id==='view-pages-franchising-download')
 validate(doc.body,doc.schema)
 const draft={...doc.body,copy:{...doc.body.copy,breadcrumbParent:'合作專區'}}
 checkPageBody(downloadPage,doc.id,doc.body,draft,doc.schema)
 validate(draft,doc.schema)
 assert.deepEqual(draft.brochurePages,doc.body.brochurePages)
}
{
 const page=pageEditors.find(p=>p.id==='franchise'),support=franchise.find(b=>b.name==='總部支援')
 const intro=docs.find(d=>d.id==='view-pages-franchising-intro'),visuals=docs.find(d=>d.id==='site-visuals')
 assert.equal(support.href,'/franchising/intro#franchise-support')
 assert.deepEqual(support.fields.filter(f=>f.schema.type==='string').map(f=>f.label),['按鈕文字','按鈕連結','總部支援背景圖片'])
 assert.equal(pagePositionContent(support,previewBodies).destination.value,previewBodies['data-franchise'].FRANCHISE_FORM_URL)
 assert.equal(pagePositionContent(support,previewBodies).mappedImage,visuals.body.images.asset_1795db00)
 const edited={...intro.body,copy:{...intro.body.copy,supportDestination:'/franchising/download'}}
 validate(edited,intro.schema);checkPageBody(page,intro.id,intro.body,edited,intro.schema)
 assert.equal(pagePositionContent(support,{...previewBodies,[intro.id]:edited}).destination.value,'/franchising/download')
 const newVisuals={...visuals.body,images:{...visuals.body.images,asset_1795db00:'/replaced-support.webp'}}
 checkPageBody(page,visuals.id,visuals.body,newVisuals,visuals.schema)
 assert.equal(pagePositionContent(support,{...previewBodies,[visuals.id]:newVisuals}).mappedImage,'/replaced-support.webp')
 assert.throws(()=>checkPageBody(page,visuals.id,visuals.body,{...newVisuals,images:{...newVisuals.images,asset_7692def0:'/unrelated.webp'}},visuals.schema),/頁面以外/)
}
{
 const page=pageEditors.find(p=>p.id==='franchise'),doc=docs.find(d=>d.id==='view-pages-franchising-intro'),marquee=franchise.find(b=>b.kind==='franchise-marquee')
 assert.deepEqual([franchise[0].name,franchise[2].name,franchise[5].name],['主視覺標題','加盟介紹輪播圖','品牌信賴'])
 for(const [index,oldName] of [[0,'頁面最上方'],[2,'品牌成果圖片'],[5,'品牌信賴與行銷']])assert(franchise[index].aliases.includes('franchise:'+oldName))
 assert.equal(marquee.href,'/franchising/intro#franchise-intro-marquee')
 assert.equal(blockThumbnail(marquee,previewBodies),doc.body.copy.field18)
 for(const [original,loop,other,alt] of [['field18','field20','field22','field19'],['field22','field24','field18','field23']]){
  const image='/section-6/franchise/hero-store.jpg',body=structuredClone(doc.body)
  body.copy[loop]=body.copy[original]
  const changed=updateFranchiseMarqueeImage(body,'copy.'+original,image)
  assert.equal(changed.copy[original],image);assert.equal(changed.copy[loop],image)
  assert.equal(changed.copy[other],body.copy[other]);assert.equal(changed.copy[alt],body.copy[alt])
  checkPageBody(page,doc.id,body,changed,doc.schema)
  const independent=updateFranchiseMarqueeImage({...body,copy:{...body.copy,[loop]:'/custom-loop.webp'}},'copy.'+original,image)
  assert.equal(independent.copy[loop],'/custom-loop.webp')
 }
}
const faqScene=pagePositionContent(franchise.find(b=>b.name==='了解加盟資訊'),previewBodies,{}, {caption:'申請條件',image:'',value:{question:'如何申請？',answer:'先填表'}})
assert.equal(faqScene.image,previewBodies['view-pages-franchising-intro'].copy.field53)
assert.equal(faqScene.items[0].value.answer,'先填表')
{
 const block=franchise.find(b=>b.name==='了解加盟資訊'),page=pageEditors.find(p=>p.id==='franchise')
 const doc=docs.find(d=>d.id==='view-pages-franchising-intro'),target='/franchising/form'
 assert(block.aliases.includes('franchise:加盟常見問題'))
 assert.equal(block.href,'/franchising/intro#franchise-faq-title')
 const previous={...doc.body,copy:{...doc.body.copy,field52:'/franchising/download',field55:'/franchising/download'}}
 const paired=updateFranchiseFaqDestination(previous,target)
 assert.equal(paired.copy.field52,target)
 assert.equal(paired.copy.field55,target)
 assert.equal(paired.copy.field53,previous.copy.field53)
 checkPageBody(page,doc.id,previous,paired,doc.schema)
 const independent={...previous,copy:{...previous.copy,field55:'/news'}}
 assert.equal(updateFranchiseFaqDestination(independent,target).copy.field55,'/news')
}
const pavilion=workbenchBlocks('pavilions',pageBlocks(pageEditors.find(p=>p.id==='pavilions'),docs)).find(b=>b.name==='品牌館空間介紹')
previewBodies['view-pages-about-exhibition'].copy.field7='/right-pavilion-photo.webp'
assert.equal(pagePositionContent(pavilion,previewBodies,{},null,'copy.field7').image,'/right-pavilion-photo.webp','Focusing the second photo must show that photo, not the first one')
assert.notEqual(thumbnailPlaceholder('申請表單'),thumbnailPlaceholder('品牌優勢問答'));assert.notEqual(thumbnailPlaceholder('網站選單'),thumbnailPlaceholder('板材比較'))
const activities=workbenchBlocks('news-activities',pageBlocks(pageEditors.find(p=>p.id==='news-activities'),docs)).find(b=>b.name==='優惠活動列表')
const activityBlocks=workbenchBlocks('news-activities',pageBlocks(pageEditors.find(p=>p.id==='news-activities'),docs)),activityManager=activityBlocks.find(b=>b.name==='文章管理')
assert(activityManager.aliases.includes('news-activities:活動管理'))
assert(activityManager.aliases.includes('news-activities:消息列表'))
assert.deepEqual(activityBlocks.filter(b=>!b.secondary).map(b=>b.name),['主視覺標題','麵包屑編輯設定','優惠活動列表','文章管理','頁面共用設定'])
assert(!activities.fields.some(f=>f.documentId==='news-articles'))
assert.equal(activityBlocks.flatMap(b=>b.fields).filter(f=>f.documentId==='news-articles'&&f.path==='items').length,1)
assert.equal(activities.href,'/news/activities#activity-list-title')
const activityItems=activityManager.fields.find(f=>f.documentId==='news-articles')
assert.equal(activityItems.schema.label,'文章清單')
assert.equal(activityItems.schema.searchLabel,'搜尋文章標題')
assert.equal(activityItems.schema.newItemLabel,'活動')
assert.deepEqual(activityItems.schema.rowFilter,{path:'summary.category',value:'activities'})
assert.equal(blockThumbnail(activities,previewBodies),previewBodies['news-articles'].items.find(i=>i.summary.category==='activities').summary.cover,'A category thumbnail cannot borrow another category cover')
const products=workbenchBlocks('products-sakura',pageBlocks(pageEditors.find(p=>p.id==='products-sakura'),docs)).find(b=>b.name==='商品清單')
const productId=previewBodies['catalog-sakura'].items[0].id,productScene=pagePositionContent(products,previewBodies,{rows:{'catalog-sakura':{[productId]:{image:'/real-source-product.webp'}}}})
assert.equal(productScene.thumbnail,'/real-source-product.webp');assert.equal(productScene.items[0].image,'/real-source-product.webp');assert(!previewBodies['catalog-sakura'].items[0].image,'Read-only source images must never become editable content')
assert.equal(itemCaption({year:'1978'},0),'1978 年');assert.equal(itemCaption({value:['45','萬'],lines:['設計模組']},0),'45 萬 · 設計模組')
const homeOne=builders.find(b=>b.id==='builders:HOME IN ONE')
const [homeOneBanner,homeOneMontage]=builderHomeOneImages
assert(homeOne.aliases.includes('builders:三大服務'))
assert.equal(homeOne.href,'/builders#'+homeOneBanner.anchor)
const serviceScene=pagePositionContent(homeOne,previewBodies)
assert.equal(serviceScene.thumbnail,homeOneBanner.originalImage)
assert.deepEqual(serviceScene.media.map(media=>media.image),[homeOneBanner.originalImage,homeOneMontage.originalImage])
assert.equal(homeOne.fields.filter(f=>f.schema.imageReading).length,2)
const serviceEdit=structuredClone(originalStrengths)
serviceEdit.copy[homeOneMontage.imageKey]='/changed-builder.webp'
validate(serviceEdit,strengthsDocument.schema)
checkPageBody(strengthsPage,builderStrengthsDocument,originalStrengths,serviceEdit,strengthsDocument.schema)
assert.deepEqual(builderHomeOneImage(serviceEdit.copy,homeOneMontage),{src:'/changed-builder.webp',alt:homeOneMontage.label})
const serviceChanges=pageChanges(builders,[strengthsDocument],{[builderStrengthsDocument]:originalStrengths},{[builderStrengthsDocument]:serviceEdit})
assert.deepEqual(serviceChanges.map(e=>[e.before,e.after,e.impacts[0].href]),[[homeOneMontage.originalImage,'/changed-builder.webp','/builders#builder-dedicated-services-image']])
assert.equal(serviceScene.mappedImage,serviceScene.image,'The shared section photo must display above the text cards')
const builderDataDocument=docs.find(d=>d.id==='data-builders')
assert(!builders.some(b=>b.name==='合作夥伴'||b.fields.some(f=>f.path==='builderPartners')))
assert.equal(searchPages([pageSummary(strengthsPage,[],docs)],'合作夥伴').length,0)
for(const legacy of [{block:'builders:合作夥伴'},{list:'data-builders:builderPartners',item:'0'},{create:'data-builders:builderPartners'}])
 assert.deepEqual(retiredBuilderPartnersRedirect({sitePage:'builders',...legacy}),{path:'/admin/content',query:{section:'builders',sitePage:'builders',block:'builders:主視覺標題'}})
assert.equal(retiredBuilderPartnersRedirect({sitePage:'builders',block:'builders:SAKURA iCare'}),undefined)
const archivedEdit=structuredClone(builderDataDocument.body)
archivedEdit.builderPartners[0].name='已停用的編輯欄位'
assert.throws(()=>checkPageBody(strengthsPage,builderDataDocument.id,builderDataDocument.body,archivedEdit,builderDataDocument.schema),/目前頁面以外的內容/)
assert.deepEqual(pageChanges(builders,[builderDataDocument],{'data-builders':builderDataDocument.body},{'data-builders':archivedEdit}),[])
assert.equal(itemWebsitePath('data-storeCases','臺北市'),'','County selection keeps the filter position instead of linking to a case detail')
assert.equal(itemWebsitePath('data-storeCases',{slug:'songzhu'}),'/gallery/songzhu')
const storeRegions=pageBlocks(pageEditors.find(p=>p.id==='stores'),docs).find(b=>b.name==='區域與縣市')
assert.equal(storeRegions.kind,'filter')
const storeRegionField=storeRegions.fields.find(field=>field.documentId==='data-storeCases'&&field.path==='regionCities')
assert(storeRegionField)
assert.deepEqual(Object.keys(storeRegionField.schema.fields),['北部','中部','南部','東部','離島'])
assert.equal(storeRegionField.schema.fields['中部'].item.label,'縣市名稱')
const serviceEditor=pageEditors.find(p=>p.id==='service'),serviceBlocks=pageBlocks(serviceEditor,docs).filter(b=>!b.secondary)
assert.deepEqual(serviceBlocks.map(b=>b.name),['主視覺標題','麵包屑編輯設定','服務流程','品牌影片','服務指南'])
{
 const document=docs.find(d=>d.id==='view-pages-service-process'),trail=serviceBlocks.find(b=>b.name==='麵包屑編輯設定')
 assert.deepEqual(trail.fields.map(f=>[f.path,f.label]),[['copy.breadcrumbHome','首頁連結文字'],['copy.breadcrumbList','服務流程目前位置文字']])
 assert.equal(trail.kind,'page-breadcrumb');assert.equal(trail.href,'/service-process#service-breadcrumb')
 assert.deepEqual(serviceBreadcrumb({}),{breadcrumbHome:'首頁',breadcrumbList:'服務流程'})
 assert.deepEqual(serviceBreadcrumb({breadcrumbHome:' ',breadcrumbList:''}),serviceBreadcrumb({}))
 const before=structuredClone(document.body),after=structuredClone(before)
 for(const values of [{breadcrumbHome:'',breadcrumbList:' '}]){
  const restored={...before,copy:{...before.copy,...values}}
  assert(!hasPageChanges(serviceBlocks,{[document.id]:before},{[document.id]:restored}))
  assert.deepEqual(pageChanges(serviceBlocks,[document],{[document.id]:before},{[document.id]:restored}),[])
 }
 Object.assign(after.copy,{breadcrumbHome:'網站首頁',breadcrumbList:'專業服務'})
 checkPageBody(serviceEditor,document.id,before,after,document.schema);validate(after,document.schema)
 const changes=pageChanges(serviceBlocks,[document],{[document.id]:before},{[document.id]:after})
 assert.deepEqual(changes.map(c=>c.path),['copy.breadcrumbHome','copy.breadcrumbList'])
 assert(changes.every(c=>c.blockId===trail.id&&c.impacts.length===1&&c.impacts[0].href===trail.href))
 const scene=pagePositionContent(trail,previewBodies,presentation)
 assert.equal(scene.contextImage,previewBodies['site-visuals'].images.asset_44761f00)
 assert(!Object.hasOwn(before.copy,'breadcrumbHome'),'Existing content must not need a database migration or backfill')
 assert.deepEqual(document.body,before)
}
{
 const page=pageEditors.find(p=>p.id==='news-activities'),blocks=workbenchBlocks(page.id,pageBlocks(page,docs))
 const trail=blocks.find(b=>b.name==='麵包屑編輯設定'),hero=blocks.find(b=>b.name==='主視覺標題')
 const document=docs.find(d=>d.id==='view-pages-news-activities-index'),article=docs.find(d=>d.id==='view-pages-news-activities-slug-')
 assert.deepEqual(trail.fields.map(f=>[f.documentId,f.path,f.label]),[[document.id,'copy.breadcrumbHome','首頁連結文字'],[document.id,'copy.breadcrumbList','優惠活動目前位置文字']])
 assert.equal(trail.kind,'page-breadcrumb');assert.equal(trail.href,'/news/activities#activity-breadcrumb')
 for(const alias of ['麵包屑導覽設定','文章最上方與返回導覽'])assert(trail.aliases.includes(page.id+':'+alias))
 assert.deepEqual(hero.fields.map(f=>[f.documentId,f.path,f.label]),[[document.id,'copy.text1','列表主視覺標題'],[article.id,'copy.text1','文章內頁主視覺標題']])
 assert.equal(blocks.flatMap(b=>b.fields).filter(f=>f.documentId===article.id&&f.path==='copy.text1').length,1)
 assert.deepEqual(activityBreadcrumb(),{breadcrumbHome:'首頁',breadcrumbList:'優惠活動'})
 assert.deepEqual(activityBreadcrumb({breadcrumbHome:' ',breadcrumbList:''}),activityBreadcrumb())
 assert.deepEqual(activityBreadcrumb({breadcrumbHome:' 品牌首頁 ',breadcrumbList:' 期間限定 '}),{breadcrumbHome:'品牌首頁',breadcrumbList:'期間限定'})
 const before=structuredClone(document.body),after={...before,copy:{...before.copy,breadcrumbHome:'品牌首頁',breadcrumbList:'期間限定'}}
 checkPageBody(page,document.id,before,after,document.schema);validate(after,document.schema)
 const changes=pageChanges(blocks,[document],{[document.id]:before},{[document.id]:after})
 assert.deepEqual(changes.map(c=>c.path),['copy.breadcrumbHome','copy.breadcrumbList'])
 assert(changes.every(c=>c.blockId===trail.id&&c.impacts.length===1&&c.impacts[0].href===trail.href))
 assert.equal(after.copy.text1,before.copy.text1);assert(!Object.hasOwn(before.copy,'breadcrumbHome'))
 const blank={...before,copy:{...before.copy,breadcrumbHome:'',breadcrumbList:' '}}
 assert(!hasPageChanges(blocks,{[document.id]:before},{[document.id]:blank}))
 const presentation={detailPath:'/news/activities/example'}
 assert.equal(newsHeroPosition(hero,presentation).previewPage,'/news/activities#activity-page-title')
 assert.deepEqual(newsHeroPosition(hero,presentation).fields.map(f=>f.documentId),[document.id])
 const articleHero=newsHeroPosition(hero,presentation,article.id)
 assert.equal(articleHero.previewPage,'/news/activities/example#article-breadcrumb')
 assert.deepEqual(articleHero.fields.map(f=>f.documentId),[article.id])
 assert.equal(newsHeroPosition(hero,{},article.id).previewPage,'/news/activities#activity-page-title')
 assert.equal(newsHeroPosition(trail,presentation),undefined)
 assert.equal(newsHeroPosition({...hero,id:'news-unknown:主視覺標題'},presentation),undefined)
 assert.deepEqual(document.body,before)
 console.log('PASS activity breadcrumb: two real fields, list-only impacts, immutable defaults, legacy aliases and independent list/article headline preview')
}
{
 const page=pageEditors.find(p=>p.id==='news-video'),blocks=workbenchBlocks(page.id,pageBlocks(page,docs))
 const trail=blocks.find(b=>b.name==='麵包屑編輯設定'),hero=blocks.find(b=>b.name==='主視覺標題')
 const document=docs.find(d=>d.id==='view-pages-news-video-index'),article=docs.find(d=>d.id==='view-pages-news-video-slug-')
 assert.equal(trail.kind,'page-breadcrumb');assert.equal(trail.href,'/news/video#video-breadcrumb')
 assert.deepEqual(trail.fields.map(f=>[f.documentId,f.path,f.label]),[[document.id,'copy.breadcrumbHome','首頁連結文字'],[document.id,'copy.breadcrumbList','媒體影音目前位置文字']])
 for(const alias of ['麵包屑導覽設定','文章最上方與返回導覽'])assert(trail.aliases.includes(page.id+':'+alias))
 assert.deepEqual(hero.fields.map(f=>[f.documentId,f.path,f.label]),[[document.id,'copy.text1','列表主視覺標題'],[article.id,'copy.text1','文章內頁主視覺標題']])
 assert.equal(blocks.flatMap(b=>b.fields).filter(f=>f.documentId===article.id&&f.path==='copy.text1').length,1)
 assert.deepEqual(videoBreadcrumb(),{breadcrumbHome:'首頁',breadcrumbList:'媒體影音'})
 assert.deepEqual(videoBreadcrumb({breadcrumbHome:' ',breadcrumbList:''}),videoBreadcrumb())
 assert.deepEqual(videoBreadcrumb({breadcrumbHome:' 品牌首頁 ',breadcrumbList:' 影音專區 '}),{breadcrumbHome:'品牌首頁',breadcrumbList:'影音專區'})
 const before=structuredClone(document.body),after={...before,copy:{...before.copy,breadcrumbHome:'品牌首頁',breadcrumbList:'影音專區'}}
 checkPageBody(page,document.id,before,after,document.schema);validate(after,document.schema)
 const changes=pageChanges(blocks,[document],{[document.id]:before},{[document.id]:after})
 assert.deepEqual(changes.map(c=>c.path),['copy.breadcrumbHome','copy.breadcrumbList'])
 assert(changes.every(c=>c.blockId===trail.id&&c.impacts.length===1&&c.impacts[0].href===trail.href))
 assert.equal(after.copy.text1,before.copy.text1)
 const blank={...before,copy:{...before.copy,breadcrumbHome:'',breadcrumbList:' '}}
 assert(!hasPageChanges(blocks,{[document.id]:before},{[document.id]:blank}))
 const presentation={detailPath:'/news/video/example'}
 assert.equal(newsHeroPosition(hero,presentation).previewPage,'/news/video#video-page-title')
 assert.deepEqual(newsHeroPosition(hero,presentation).fields.map(f=>f.documentId),[document.id])
 const detail=newsHeroPosition(hero,presentation,article.id)
 assert.equal(detail.previewPage,'/news/video/example#article-breadcrumb');assert.deepEqual(detail.fields.map(f=>f.documentId),[article.id])
 assert.equal(newsHeroPosition(hero,{},article.id).previewPage,'/news/video#video-page-title')
 assert.equal(newsHeroPosition(trail,presentation),undefined)
 assert.deepEqual(document.body,before)
 console.log('PASS media breadcrumb: two real fields, list-only impacts, preserved values/aliases, blank reset and independent list/article headline preview')
}
{
 const page=pageEditors.find(p=>p.id==='news-latest'),blocks=workbenchBlocks(page.id,pageBlocks(page,docs))
 const trail=blocks.find(b=>b.name==='麵包屑編輯設定'),hero=blocks.find(b=>b.name==='主視覺標題')
 const document=docs.find(d=>d.id==='view-pages-news-latest-index'),article=docs.find(d=>d.id==='view-pages-news-latest-slug-')
 assert.equal(trail.kind,'page-breadcrumb');assert.equal(trail.href,'/news/latest#latest-breadcrumb')
 assert.deepEqual(trail.fields.filter(f=>!f.schema.advanced).map(f=>[f.path,f.label]),[['copy.breadcrumbHome','首頁連結文字'],['copy.breadcrumbList','最新消息目前位置文字']])
 const parent=trail.fields.find(f=>f.path==='copy.breadcrumbParent')
 assert.equal(parent.schema.advanced,true);assert.equal(parent.schema.disclosureTitle,'上層導覽文字（進階）');assert.equal(parent.schema.inlineHelp,true)
 assert.deepEqual(hero.fields.map(f=>[f.documentId,f.path,f.label]),[[document.id,'copy.text1','列表主視覺標題'],[article.id,'copy.text1','文章內頁主視覺標題']])
 assert.equal(blocks.flatMap(b=>b.fields).filter(f=>f.documentId===article.id&&f.path==='copy.text1').length,1)
 for(const alias of ['文章最上方與返回導覽','麵包屑導覽設定'])assert(trail.aliases.includes(page.id+':'+alias))
 const original=structuredClone(document.body),before={...original,copy:{...original.copy,breadcrumbParent:'原上層消息'}}
 const after={...before,copy:{...before.copy,breadcrumbHome:'品牌首頁',breadcrumbList:'品牌新訊'}}
 checkPageBody(page,document.id,before,after,document.schema);validate(after,document.schema)
 assert.equal(after.copy.breadcrumbParent,'原上層消息');assert.equal(after.copy.text1,original.copy.text1)
 assert.deepEqual(latestNewsBreadcrumb(after.copy),{breadcrumbHome:'品牌首頁',breadcrumbParent:'原上層消息',breadcrumbList:'品牌新訊'})
 const changes=pageChanges(blocks,[document],{[document.id]:before},{[document.id]:after})
 assert.deepEqual(changes.map(c=>c.path),['copy.breadcrumbHome','copy.breadcrumbList'])
 assert(changes.every(c=>c.blockId===trail.id&&c.impacts.length===2&&c.impacts[0].href===trail.href))
 const cleared={...before,copy:{...before.copy,breadcrumbHome:'',breadcrumbList:' '}}
 assert.deepEqual(latestNewsBreadcrumb(cleared.copy),{breadcrumbHome:'首頁',breadcrumbParent:'原上層消息',breadcrumbList:'最新消息'})
 assert(!hasPageChanges(blocks,{[document.id]:before},{[document.id]:cleared}))
 const presentation={detailPath:'/news/latest/example'}
 assert.equal(newsHeroPosition(hero,presentation).previewPage,'/news/latest#latest-page-title')
 assert.deepEqual(newsHeroPosition(hero,presentation).fields.map(f=>f.documentId),[document.id])
 const detail=newsHeroPosition(hero,presentation,article.id)
 assert.equal(detail.previewPage,'/news/latest/example#article-breadcrumb');assert.deepEqual(detail.fields.map(f=>f.documentId),[article.id])
 assert.equal(newsHeroPosition(hero,{},article.id).previewPage,'/news/latest#latest-page-title')
 assert.equal(newsHeroPosition(trail,presentation),undefined)
 assert.deepEqual(document.body,original)
 console.log('PASS latest-news breadcrumb: two primary fields, preserved advanced parent and shared list/detail behavior, unchanged values, legacy aliases and independent hero preview')
}
{
 let breadcrumbCount=0
 for(const page of pageEditors)for(const block of pageBlocks(page,docs))for(const field of block.fields.filter(field=>/^copy\.breadcrumb[A-Z]/.test(field.path))){
  const doc=docs.find(doc=>doc.id===field.documentId),before=structuredClone(doc.body),key=field.path.slice(5)
  delete before.copy[key]
  const snapshot=JSON.stringify(before)
  assert.equal(field.schema.placeholder,undefined,'Unset breadcrumb fields must visibly stay blank: '+doc.id+':'+field.path)
  for(const value of [undefined,'','  \t ']){
   const after=withValue(before,field.path,value)
   assert.equal(pageFieldValue({[doc.id]:after},field),'')
   assert(!hasPageChanges([block],{[doc.id]:before},{[doc.id]:after}))
   assert.deepEqual(pageChanges([block],[doc],{[doc.id]:before},{[doc.id]:after}),[])
  }
  for(const value of [' 保留自訂文字 ',field.schema.help.match(/「(.*?)」/)[1]]){
   const saved=withValue(before,field.path,value),cleared=withValue(saved,field.path,'')
   assert.equal(pageFieldValue({[doc.id]:saved},field),value,'Saved overrides must not be trimmed, replaced or hidden')
   checkPageBody(page,doc.id,before,saved,doc.schema);validate(saved,doc.schema)
   assert(hasPageChanges([block],{[doc.id]:saved},{[doc.id]:cleared}))
   const changes=pageChanges([block],[doc],{[doc.id]:saved},{[doc.id]:cleared})
   assert.equal(changes.length,1);assert.equal(changes[0].path,field.path);assert.equal(changes[0].before,value);assert.equal(changes[0].after,'尚未設定')
   assert.equal(pageFieldValue({[doc.id]:cleared},field),'')
  }
  assert.equal(JSON.stringify(before),snapshot,'Reading blank fields must not backfill original content')
  breadcrumbCount++
 }
 assert.equal(breadcrumbCount,36)
 console.log('PASS all 36 breadcrumb fields: visibly blank when unset, no placeholder fallback or phantom edits, preserved saved overrides, legal explicit reset and immutable source data')
}
for(const [name,oldName,anchor,field] of [
 ['服務流程','服務流程與介紹','service-intro-title','serviceSteps'],
 ['品牌影片','服務介紹影片','service-brand-video','serviceVideoSrc'],
 ['服務指南','服務指南問答','service-guide','faqGroups'],
]){
 const block=serviceBlocks.find(b=>b.name===name)
 assert(block.aliases.includes('service:'+oldName))
 assert.equal(block.href,'/service-process#'+anchor)
 assert(block.fields.some(f=>f.path===field))
 assert.equal(searchPages([pageSummary(serviceEditor,[],docs)],oldName)[0].block.id,block.id)
}
const serviceVideo=serviceBlocks.find(b=>b.kind==='video')
const legacyVideo={...serviceVideo,fields:serviceVideo.fields.filter(f=>f.documentId!=='site-visuals')}
assert.equal(pagePositionContent(legacyVideo,{},{serviceVideoCover:'/service-poster.webp'}).image,'/service-poster.webp')
const newsOverview=pageSummary(pageEditors.find(p=>p.id==='news'),[],docs)
const overviewSections=[
 ['優惠消息列表','全部消息列表','news-list-title',['items','copy.text2']],
 ['最新文章','最近文章推薦','sidebar-recent-title',['copy.text4']],
 ['頁面共用設定','消息分類選單','news-tags-title',['newsCategories','copy.text3','newsOverviewEntry']],
]
assert.deepEqual(newsOverview.blocks.filter(b=>!b.secondary).map(b=>b.name),['主視覺標題','麵包屑編輯設定',...overviewSections.map(row=>row[0])])
for(const [name,oldName,anchor,fields] of overviewSections){
 const block=newsOverview.blocks.find(b=>b.name===name)
 assert(block.aliases.includes('news:'+oldName))
 assert.equal(block.href,'/news#'+anchor)
 assert.deepEqual(block.fields.map(f=>f.path).sort(),[...fields].sort())
 assert.equal(searchPages([newsOverview],oldName)[0].block.id,block.id)
}
assert.equal(newsOverview.blocks.find(b=>b.name==='頁面共用設定').fields.find(f=>f.path==='newsCategories').schema.label,'消息分類標籤')
assert.equal(searchPages([newsOverview],'最新消息分類標籤')[0].block.id,'news:頁面共用設定')
assert(newsOverview.blocks.find(b=>b.name==='優惠消息列表').aliases.includes('news:最新消息列表'))
assert.equal(searchPages([newsOverview],'最新消息列表')[0].block.id,'news:優惠消息列表')
const newsSamples={samples:[{title:'總覽文章'}],recentArticles:[{title:'側欄文章'}]}
assert.equal(pagePositionContent(newsOverview.blocks.find(b=>b.name==='優惠消息列表'),{},newsSamples).items[0].title,'總覽文章')
assert.equal(pagePositionContent(newsOverview.blocks.find(b=>b.name==='最新文章'),{},newsSamples).items[0].title,'側欄文章')
const overviewField=newsOverview.blocks.find(b=>b.name==='優惠消息列表').fields.find(f=>f.documentId==='news-articles')
assert(overviewField.schema.newsOverview&&!overviewField.schema.rowFilter)
assert(!newsOverview.unpublishIds.includes('news-articles'))
const overviewNewsDoc=docs.find(d=>d.id==='news-articles'),overviewEdit=structuredClone(overviewNewsDoc.body)
for(const item of overviewEdit.items)item.summary.excerpt+='驗收預覽'
checkPageBody(newsOverview,overviewNewsDoc.id,overviewNewsDoc.body,overviewEdit,overviewNewsDoc.schema)
const publishedNews=publicContent('data-news',overviewNewsDoc.body).newsArticles
assert.deepEqual(overviewNewsDoc.body.items.filter(i=>i.enabled).sort((a,b)=>compareNewsDates(a.summary.publishedAt,b.summary.publishedAt)).map(i=>i.id),publishedNews.map(i=>i.id))
{
 const {recentNewsArticles}=publicContent('data-news',overviewNewsDoc.body)
 const blocks=workbenchBlocks('news',newsOverview.blocks,recentNewsArticles)
 const sidebar=blocks.find(block=>block.kind==='news-recent'),field=sidebar.fields.find(f=>f.documentId==='news-articles')
 assert.equal(field.path,overviewField.path,'Sidebar editing uses the original article path')
 const draft=structuredClone(overviewNewsDoc.body)
 draft.items.reverse()
 const indexes=recentArticleIndexes(draft.items,field.schema.recentArticleIds)
 assert.deepEqual(indexes.map(index=>draft.items[index].id),recentNewsArticles.map(article=>article.id))
 const article=draft.items[indexes[0]]
 article.summary.title='側欄的文章草稿'
 const bodyArticle=draft.items[indexes.find(index=>draft.items[index].detail.sections?.some(section=>section.paragraphs?.length))]
 bodyArticle.detail.sections.find(section=>section.paragraphs?.length).paragraphs[0]='本次修改的內文'
 const preview=pagePositionContent(sidebar,{'news-articles':draft})
 assert.deepEqual(preview.items.map(item=>item.id),recentNewsArticles.map(article=>article.id))
 assert.equal(preview.items[0].title,article.summary.title)
 assert.equal(preview.items[0].image,article.summary.cover)
 checkPageBody(newsOverview,overviewNewsDoc.id,overviewNewsDoc.body,draft,overviewNewsDoc.schema)
}
for(const brand of ['sakura','svago','teka']){
 const p=pageEditors.find(p=>p.id==='products-'+brand)
 const brandBlocks=workbenchBlocks(p.id,pageBlocks(p,docs))
 assert.deepEqual(p.unpublishIds,['catalog-'+brand])
 assert.equal(brandBlocks.find(b=>b.name==='品牌介紹').href,'/products/'+brand+'#sakura-product-story-title')
 assert.deepEqual(brandBlocks.map(b=>b.displayName||b.name),['主視覺設定','麵包屑編輯設定','品牌介紹','分類、系列與商品列表','商品同步資訊','商品內頁共用文字','相關商品','商品型錄'])
 assert(brandBlocks[0].aliases.includes(p.id+':主視覺與麵包屑'))
 assert.deepEqual(brandBlocks[1].fields.map(f=>f.path.split('.').at(-1)),['homeLabel','label','detailLabel'])
 assert.equal(brandBlocks[1].href,'/products/'+brand+'#product-brand-breadcrumb')
 assert.deepEqual(brandBlocks[3].fields.map(f=>f.path.split('.').at(-1)),['listEnglish','categoryHeadings'])
 assert(!brandBlocks.some(b=>b.fields.some(f=>/\.(searchLabel|searchHint|searchButton|noResults|allLabel)$/.test(f.path))))
 const listing=brandBlocks.find(b=>b.name==='商品清單')
 assert.equal(listing.href,'/products/'+brand)
 assert.equal(listing.fields[0].schema.searchLabel,undefined)
 assert.deepEqual(listing.fields.map(f=>f.path),['items'])
 assert(!brandBlocks.some(b=>b.fields.some(f=>f.path.includes('productDetails'))))
 assert.equal(listing.fields[0].schema.source,true)
 assert.equal(listing.fields[0].schema.readOnly,true)
 assert(listing.aliases.includes(p.id+':商品顯示與排序'))
 assert.match(listing.hint,/外部系統同步/)
 assert.equal(listing.displayName,'商品同步資訊')
 const block=brandBlocks.find(b=>b.name==='商品頁型錄按鈕')
 assert.deepEqual(block.fields.slice(0,4).map(f=>f.label),['區塊英文標籤','區塊中文主標題','區塊英文主標題（第一段）','區塊英文主標題（第二段）'])
 assert.equal(block.fields.filter(f=>f.schema.format==='url').length,1)
 assert.equal(block.previewPage,'/products/'+brand)
 const catalogueCovers=[{title:'已公開型錄',image:'/real-cover.webp'}]
 const position=pagePositionContent(block,previewBodies,{catalogueCovers})
 assert.equal(position.fixedAction,'廚房商品型錄下載')
 assert.deepEqual(position.items,catalogueCovers)
}
const faqBodies=JSON.stringify(previewBodies),faqContent=pagePositionContent(franchise.find(b=>b.name==='了解加盟資訊'),previewBodies,{}, {caption:'如何申請',image:'',value:{question:'如何申請？',answer:'先填表'}})
assert.equal(faqContent.questions[0].answer,'先填表');assert.equal(faqContent.image,previewBodies['view-pages-franchising-intro'].copy.field53);assert(faqContent.contextImage)
assert.equal(JSON.stringify(previewBodies),faqBodies)
assert(builderScene.heading.some(f=>f.value==='目前輸入的建商標題'))
assert(!builderScene.bodyText.some(f=>f.path==='copy.field7'))
assert(builderScene.auxiliary.some(f=>f.path==='copy.field7'&&f.value===previewBodies['view-pages-builders-index'].copy.field7))
for(const category of ['video']){
 const id='news-'+category,blocks=workbenchBlocks(id,pageBlocks(pageEditors.find(p=>p.id===id),docs))
 const articleBlock=blocks[1]
 assert.equal(articleBlock.name,'麵包屑編輯設定')
 assert.equal(articleBlock.kind,'page-breadcrumb')
 assert(articleBlock.aliases.includes(id+':文章最上方與返回導覽'))
 const copy=previewBodies['view-pages-'+id+'-slug-'].copy
 const sample={title:'已公開文章',image:'/actual-cover.webp'},background='/article-background.webp'
 const scene=newsBreadcrumbPosition(articleBlock,previewBodies,{detailSample:sample,detailHeroImage:background})
 assert.equal(scene.image,background)
 assert.equal(scene.article,sample)
 assert.equal(scene.title,copy.text1)
 assert.deepEqual(scene.categories.map(c=>c.value),[newsOverviewEntry(previewBodies[newsCategoryDocument]).label,copy.text5])
 if(category!=='latest'){
  const shared=blocks.find(b=>b.id===id+':頁面共用設定')
  assert.equal(shared.kind,'news-shared')
  assert(shared.aliases.includes(id+':文章旁的分類選單'))
  assert.deepEqual(shared.fields.map(f=>f.path),[])
  assert(shared.fields.every(f=>f.schema.sharedSetting.scope==='所有'+(category==='activities'?'優惠活動':'媒體影音')+'文章內頁共用'))
  assert.equal(shared.fields.filter(f=>f.formGroup==='文章標題上方的分類連結').length,0)
  assert.equal(shared.fields.filter(f=>f.formGroup==='文章底部的分類選單').length,0)
  const sharedScene=newsBreadcrumbPosition(shared,previewBodies,{detailSample:sample,detailHeroImage:background})
  assert.equal(sharedScene.sharedCategories,undefined,'Retired footer settings must not appear in category-page editors')
  assert.equal(sharedScene.article,sample)
  assert.equal(sharedScene.image,background)
  assert(shared.fields.filter(f=>/^copy\.(field2|text3|field4|text5)$/.test(f.path)).every(f=>!f.schema.readOnly&&!f.schema.advanced),'Public header links must remain editable')
 }
 if(category==='latest'){
  assert.deepEqual(blocks.filter(b=>!b.secondary).map(b=>b.name),['主視覺標題','麵包屑編輯設定','最新消息列表','文章管理','頁面共用設定'])
  assert(blocks[3].aliases.includes(id+':消息管理')&&blocks[3].aliases.includes(id+':文章報名圖片提示'))
  assert(blocks[4].aliases.includes(id+':文章旁的分類選單'))
  assert.equal(blocks[2].href,'/news/latest#latest-list-title')
  assert(blocks[3].aliases.includes(id+':消息文章管理')&&blocks[3].aliases.includes(id+':消息列表'))
  assert(!blocks[2].fields.some(f=>f.documentId==='news-articles'))
  assert.equal(blocks.flatMap(b=>b.fields).filter(f=>f.documentId==='news-articles'&&f.path==='items').length,1)
  const items=blocks[3].fields.find(f=>f.documentId==='news-articles')
  assert.equal(items.schema.label,'文章清單');assert.equal(items.schema.searchLabel,'搜尋文章標題');assert.equal(items.schema.newItemLabel,'消息')
  assert.deepEqual(items.schema.rowFilter,{path:'summary.category',value:'latest'});assert(items.schema.newsOverview)
  const listDoc=docs.find(d=>d.id==='view-pages-news-latest-index'),articleDoc=docs.find(d=>d.id==='view-pages-news-latest-slug-'),edited=structuredClone(listDoc.body)
  assert.deepEqual(scene.trail,{breadcrumbHome:'首頁',breadcrumbParent:'優惠消息',breadcrumbList:'最新消息'})
  edited.copy.breadcrumbHome='返回首頁';edited.copy.breadcrumbList='品牌動態'
  validate(edited,listDoc.schema)
  checkPageBody(pageEditors.find(p=>p.id===id),listDoc.id,listDoc.body,edited,listDoc.schema)
  assert.equal(newsBreadcrumbPosition(articleBlock,{...previewBodies,[listDoc.id]:edited}).trail.breadcrumbList,'品牌動態')
  assert.equal(scene.sharedCategories,undefined)
  assert(!blocks.flatMap(b=>b.fields).some(f=>f.documentId===articleDoc.id&&f.path==='copy.text6'))
  assert.throws(()=>checkPageBody(pageEditors.find(p=>p.id===id),articleDoc.id,articleDoc.body,{...articleDoc.body,copy:{...copy,text6:'不可修改'}},articleDoc.schema),/頁面以外/)
 }
}
const image='/home-2026/hero/10bn/aikitchen.webp',selected={caption:'AI Kitchen',image,value:{image,description:'介紹'}}
const before=JSON.stringify(selected);assert.equal(positionContent(home[0],{},selected).image,image);assert.equal(JSON.stringify(selected),before)
assert.equal(itemThumbnail({name:'來源商品'},{},{image:'/source.webp'}),'/source.webp')
const privateImage='/media/12345678-1234-1234-1234-123456789abc'
assert.equal(firstImage(['',privateImage]),privateImage)
assert.equal(firstImage([{image:''},{image:'https://images.example.test/kitchen.avif?size=small'}]),'https://images.example.test/kitchen.avif?size=small')
assert.equal(firstImage({images:['/download.pdf?token=x',privateImage]}),privateImage)
assert.equal(firstImage({href:'/products/sakura',video:'/video.mp4'}),'')
assert.equal(firstImage({pdfUrl:privateImage,brochureUrl:privateImage}),'','Private PDF files must not be treated as photos')
assert.equal(itemThumbnail(['',privateImage]),privateImage)
assert.equal(blockThumbnail({fields:[{documentId:'test',path:'decor',label:'裝飾線稿',schema:{type:'string',format:'media'}},{documentId:'test',path:'poster',label:'影片封面',schema:{type:'string',format:'media'}}]},{test:{decor:'/decor/drawing.png',poster:'/actual-poster.webp'}}),'/actual-poster.webp')
for(const label of ['文字段落','全台門市據點','型錄 PDF'])assert.match(decodeURIComponent(thumbnailPlaceholder(label)),/^data:image\/svg\+xml,<svg[\s\S]+<\/svg>$/)
assert.notEqual(thumbnailPlaceholder('文字段落'),thumbnailPlaceholder('全台門市據點'))
assert(!thumbnailPlaceholder('<script>不可信標題</script>').includes('script'))
const thumbnailSource=await readFile(new URL('../components/admin/AdminThumbnail.vue',import.meta.url),'utf8'),thumbnailProps=reactive({src:privateImage,alt:'SAKURA縮圖',contain:true}),thumbnailContext={computed,defineProps:()=>thumbnailProps,thumbnailPlaceholder}
runInNewContext(ts.transpileModule(thumbnailSource.match(/<script setup[^>]*>([\s\S]*?)<\/script>/)[1].replace(/^import .*$/gm,'')+'\nthis.mark=mark;',{compilerOptions:{target:ts.ScriptTarget.ES2022}}).outputText,thumbnailContext)
assert.equal(thumbnailContext.mark.value,true,'Uploaded logos retain full image display even without a recognizable filename')
thumbnailProps.contain=false;thumbnailProps.alt='品牌標誌縮圖';assert.equal(thumbnailContext.mark.value,true)
thumbnailProps.alt='一般照片';assert.equal(thumbnailContext.mark.value,false)
const source=await readFile(new URL('../components/admin/AdminItems.vue',import.meta.url),'utf8')
const script=source.match(/<script setup[^>]*>([\s\S]*?)<\/script>/)[1].replace(/^import .*$/gm,'')
const code=ts.transpileModule(script+'\nthis.ui={copyKey,choose,back,item,add,move,remove,articleActions,rows,active,visible,page,search,itemSchema,reorder,startDrag,drop,toggleVisibility,dragged,cancelItem,changed,focusRow,root};',{compilerOptions:{target:ts.ScriptTarget.ES2022}}).outputText
const model=reactive({modelValue:Array.from({length:8},(_,i)=>({id:'row-'+i,title:'內容 '+i,image:'/image.webp'})),schema:{type:'array',label:'輪播內容',item:{type:'object',fields:{id:{type:'string'},title:{type:'string'}}},template:{id:'',title:''}},documentId:'home',path:'slides'})
const route=reactive({query:{}}),state=ref({}),errors=ref([]),workbench={rows:ref({}),baseline:ref({home:{slides:JSON.parse(JSON.stringify(model.modelValue))}}),focused:ref(''),editing:ref(''),selection:ref(null),metadata:ref({}),busy:ref(false),select:()=>{}},emitted=[]
const context={editableTemplate,blankStore,isCaseList,ref,computed,watch,nextTick,useRoute:()=>route,useRouter:()=>({replace:async value=>{route.query=value.query}}),sameContent,itemPublication,compareNewsDates,recentArticleIndexes,defineProps:()=>model,defineEmits:()=>((_,v)=>{emitted.push(v);model.modelValue=v}),inject:(key,fallback)=>({'cms-workbench':workbench,'cms-item-selections':state,'cms-field-errors':errors}[key]??fallback),provide:()=>{},valueAt,pageFieldValue,itemKey,itemCaption,itemThumbnail,freshArticleValue,articleDateLabel,newStoreId:()=>123,crypto:{randomUUID},CSS:{escape:x=>x},document:{querySelector:()=>null},window:{confirm:()=>true},JSON}
const scope=effectScope();scope.run(()=>runInNewContext(code,context))
await nextTick();const ui=context.ui
assert.equal(ui.visible.value.length,6);assert.equal(workbench.selection.value.caption,'內容 0');assert.equal(workbench.editing.value,'')
ui.choose(ui.rows.value[2]);assert.equal(emitted.length,0);assert.equal(workbench.selection.value.caption,'內容 2');assert.equal(workbench.editing.value,'')
ui.choose(ui.rows.value[2],true);assert.equal(workbench.editing.value,'home:slides')
ui.item(2,{...model.modelValue[2],title:'修改後'});await nextTick();assert.equal(workbench.selection.value.caption,'修改後')
ui.back();assert.equal(workbench.editing.value,'');assert.equal(model.modelValue[2].title,'修改後');assert.equal(ui.active.value.key,'row-2')
ui.page.value=2;await nextTick();assert.equal(ui.visible.value.length,2);assert.equal(ui.active.value.key,'row-6')
ui.search.value='修改後';await nextTick();assert.equal(ui.page.value,1);assert.equal(ui.active.value.key,'row-2')
errors.value=[{documentId:'home',path:'slides.5.title',message:'請填寫'}];await nextTick();assert.equal(ui.active.value.key,'row-5');assert.equal(workbench.editing.value,'home:slides')
model.schema.source=true;assert.equal(ui.itemSchema.value.fields.id.readOnly,true)
errors.value=[];model.documentId='news-articles';model.path='items';model.modelValue=[];model.schema={...docs.find(d=>d.id==='news-articles').schema.fields.items,newCategory:'activities',newItemLabel:'活動'};ui.add();await nextTick()
assert.equal(ui.active.value.value.summary.category,'activities');assert.equal(ui.active.value.value.summary.categoryLabel,'優惠活動');assert.equal(ui.active.value.value.summary.excerpt,'');assert.equal(ui.active.value.value.summary.cover,'');assert.equal(ui.active.value.value.detail.sections.length,0,'New articles must not copy a real existing article')
{
 const row=ui.active.value,snapshot=JSON.stringify(model.modelValue)
 let question=''
 context.window.confirm=text=>{question=text;return false}
 assert.equal(ui.articleActions.value.back,'返回文章總列表')
 ui.remove(row.index)
 assert(question.includes('刪除整篇文章')&&question.includes(row.value.summary.title))
 assert.equal(JSON.stringify(model.modelValue),snapshot)
 context.window.confirm=()=>true
}
model.documentId='custom-cases';model.schema=editingSchema(docs.find(d=>d.id==='custom-cases').schema,'custom-cases').fields.items;model.modelValue=Array.from({length:8},(_,i)=>({...JSON.parse(JSON.stringify(model.schema.template)),id:'case-'+i,title:'案例 '+i}));state.value={};workbench.focused.value='';workbench.editing.value='';await nextTick()
ui.choose(ui.rows.value[0]);workbench.focused.value='another-list:items';workbench.editing.value='another-list:items';const oldCases=JSON.stringify(model.modelValue);ui.reorder(0,2);await nextTick();assert.equal(workbench.focused.value,'custom-cases:items');assert.equal(workbench.editing.value,'','Moving a custom case must leave an unrelated editor')
assert.equal(model.modelValue.slice(0,3).map(i=>i.id).join(','),'case-1,case-2,case-0','Drag ordering inserts the selected case, not swaps two rows');assert.equal(ui.active.value.key,'case-0');assert.notEqual(JSON.stringify(model.modelValue),oldCases)
ui.toggleVisibility(ui.active.value);await nextTick();assert.equal(ui.active.value.value.enabled,false);assert.equal(workbench.selection.value.value.enabled,false);ui.toggleVisibility(ui.active.value);await nextTick();assert.equal(ui.active.value.value.enabled,true)
ui.reorder(2,6);await nextTick();assert.equal(ui.page.value,2);assert.equal(ui.active.value.key,'case-0');assert.equal(ui.visible.value[0].key,'case-0')
ui.search.value='案例 0';await nextTick();const filteredSnapshot=JSON.stringify(model.modelValue);ui.reorder(6,0);assert.equal(JSON.stringify(model.modelValue),filteredSnapshot,'Filtering must not reorder hidden rows')
ui.search.value='';await nextTick();workbench.busy.value=true;ui.reorder(0,1);ui.toggleVisibility(ui.rows.value[0]);assert.equal(JSON.stringify(model.modelValue),filteredSnapshot);workbench.busy.value=false
const transfer={value:'',effectAllowed:'',setData(type,value){this.value=value},getData(){return this.value}},dragEvent={dataTransfer:transfer,preventDefault(){}}
ui.startDrag(dragEvent,ui.rows.value[0]);ui.drop(dragEvent,ui.rows.value[2]);await nextTick();assert.equal(transfer.effectAllowed,'move');assert.equal(ui.active.value.index,2);assert.equal(ui.dragged.value,'')
const protectedSnapshot=JSON.stringify(model.modelValue);ui.startDrag(dragEvent,ui.rows.value[0]);transfer.value='unrelated-table';ui.drop(dragEvent,ui.rows.value[2]);assert.equal(JSON.stringify(model.modelValue),protectedSnapshot,'Foreign drag data must not move cases')
for(const [from,to]of [[-1,2],[0,99],[NaN,0],[0,1.5]])ui.reorder(from,to);assert.equal(JSON.stringify(model.modelValue),protectedSnapshot)
const renamedRow=ui.rows.value.find(r=>r.key==='case-0');ui.search.value=renamedRow.value.title;await nextTick();ui.choose(ui.active.value,true);let automaticOpens=0;workbench.select=()=>automaticOpens++
ui.item(ui.active.value.index,{...ui.active.value.value,title:'改名後仍可找到'});await nextTick();assert.equal(ui.rows.value.length,0);await ui.back();await nextTick();assert.equal(ui.search.value,'');assert.equal(ui.active.value.key,'case-0');assert(ui.visible.value.some(r=>r.key==='case-0'));assert.equal(automaticOpens,0,'Returning from a renamed filtered item must not open the position dialog')
const existingCases=JSON.stringify(model.modelValue)
ui.page.value=2;await nextTick()
ui.add();await nextTick();assert.equal(ui.active.value.value.title,'','空白新增不能寫入範例標題');assert.equal(ui.active.value.value.enabled,true);assert.equal(workbench.editing.value,'custom-cases:items')

assert.equal(ui.page.value,1)
assert.equal(ui.active.value.index,0)
assert.equal(ui.visible.value[0].key,ui.active.value.key)
assert.equal(JSON.stringify(model.modelValue.slice(1)),existingCases)
const originalCase=ui.rows.value[1]
originalCase.value.caseListedAt=100
const originalCaseJson=JSON.stringify(originalCase.value)
ui.copyKey.value=originalCase.key
ui.add()
await nextTick()
assert.notEqual(ui.active.value.value.id,originalCase.value.id)
assert.equal(ui.active.value.value.title,originalCase.value.title)
assert.equal(ui.copyKey.value,'')
assert.equal(JSON.stringify(originalCase.value),originalCaseJson)

assert.equal(ui.active.value.index,0)
assert.equal(ui.active.value.value.caseListedAt,0)
assert.equal(model.modelValue[2].id,originalCase.key)
ui.reorder(0,1);await nextTick()
assert.equal(ui.active.value.index,1)
ui.cancelItem();await nextTick()
assert.equal(model.modelValue[1].id,originalCase.key)

model.documentId='data-storeCases';model.path='storeCases'
model.schema=editingSchema(docs.find(d=>d.id==='data-storeCases').schema,'data-storeCases').fields.storeCases
model.modelValue=Array.from({length:46},(_,i)=>({...JSON.parse(JSON.stringify(model.schema.template)),slug:'store-'+i,title:'門市 '+i}))
state.value={};workbench.focused.value='';workbench.editing.value='';await nextTick()
const storeOrder=JSON.stringify(model.modelValue)
ui.page.value=8;await nextTick()
ui.add();await nextTick()
assert.equal(ui.page.value,1)
assert.equal(ui.active.value.index,0)
assert.equal(ui.active.value.value.title,'')
assert.equal(JSON.stringify(model.modelValue.slice(1)),storeOrder)
ui.move(0,1);await nextTick()
assert.equal(ui.active.value.index,1)
ui.cancelItem();await nextTick()
assert.equal(JSON.stringify(model.modelValue),storeOrder)
ui.search.value='門市 45';await nextTick()
ui.copyKey.value='store-45';ui.add();await nextTick()
assert.equal(ui.search.value,'')
assert.equal(ui.visible.value[0].key,ui.active.value.key)
assert.equal(ui.active.value.value.title,'門市 45')
assert.notEqual(ui.active.value.key,'store-45')
assert.equal(JSON.stringify(model.modelValue.slice(1)),storeOrder)

// Cancellation must restore only this record, even after moving a row without an ID.
model.documentId='cancel-test';model.path='items';model.schema={type:'array',label:'測試清單',item:{type:'object',fields:{title:{type:'string',label:'名稱'}}},template:{title:''}}
model.modelValue=[{title:'甲'},{title:'乙'},{title:'丙'}];workbench.baseline.value={'cancel-test':{items:JSON.parse(JSON.stringify(model.modelValue))}};workbench.rows.value={};state.value={};workbench.focused.value='';await nextTick()
ui.choose(ui.rows.value[0],true);ui.item(0,{title:'甲修改'});ui.item(1,{title:'乙修改'});await nextTick();ui.move(0,1);await nextTick()
assert.equal(ui.active.value.value.title,'甲修改');ui.cancelItem();await nextTick()
assert.equal(model.modelValue[0].title,'乙修改');assert.equal(model.modelValue[1].title,'甲');assert.equal(ui.active.value.value.title,'甲');assert.equal(ui.changed(ui.active.value),false)
ui.back();ui.choose(ui.rows.value[0],true);ui.cancelItem();await nextTick();assert.equal(model.modelValue[0].title,'乙','Reopening a record must still restore the last saved value')
const count=model.modelValue.length;ui.add();await nextTick();assert.equal(model.modelValue.length,count+1);ui.cancelItem();await nextTick();assert.equal(model.modelValue.length,count,'Cancelling a new item removes only that item')
// A deep link opens the right item and page once, without repeatedly stealing input focus.
model.documentId='direct-test';model.modelValue=Array.from({length:9},(_,i)=>({id:'direct-'+i,title:'項目'+i}));workbench.rows.value={};state.value={};route.query={list:'direct-test:items',item:'direct-8'};await nextTick();await nextTick()
assert.equal(ui.active.value.key,'direct-8');assert.equal(ui.page.value,2);assert.equal(workbench.editing.value,'direct-test:items')
ui.item(8,{...model.modelValue[8],title:'仍在編輯'});await nextTick();assert.equal(ui.active.value.key,'direct-8');await ui.back();await nextTick();assert.equal(route.query.item,undefined);assert.equal(route.query.list,undefined);route.query={list:'direct-test:items',item:'direct-8'};await nextTick();await nextTick();assert.equal(workbench.editing.value,'direct-test:items','The same search result must be able to reopen after returning')
const shortcutBefore=model.modelValue.length;model.schema.source=false;route.query={create:'direct-test:items'};await nextTick();await new Promise(resolve=>setImmediate(resolve));assert.equal(model.modelValue.length,shortcutBefore+1);assert.equal(route.query.create,undefined);await nextTick();assert.equal(model.modelValue.length,shortcutBefore+1,'An already-consumed create link must not add another item')
let returnedToAdd=0;ui.root.value={querySelector:selector=>selector.includes('data-row-key')?null:{focus:()=>returnedToAdd++}};ui.focusRow();await nextTick();assert.equal(returnedToAdd,1,'Cancelling the last new item returns focus to add/search instead of the page body');ui.root.value=undefined
// Region management filters the view while preserving global indexes and editing state.
model.documentId=HOME_STORES_ID;model.path='stores'
const storeSchema=home.find(b=>b.id==='home:全台門市據點').fields.find(f=>f.path==='stores').schema
const storeRows=Array.from({length:10},(_,i)=>({id:200+i,name:'門市 '+i,region:i%3===1?'中部':'北部',city:i%3===1?'臺中市':'臺北市',address:'原地址 '+i,phone:'原電話 '+i}))
model.modelValue=structuredClone(storeRows);workbench.baseline.value={[HOME_STORES_ID]:{stores:structuredClone(storeRows)}};workbench.rows.value={};state.value={};route.query={};errors.value=[];workbench.focused.value='';workbench.editing.value=''
model.schema=homeStoreListSchema(storeSchema,'北部');await nextTick()
assert.equal(ui.rows.value.length,7);assert.equal(ui.visible.value.length,6)
assert.equal(ui.rows.value[1].index,2,'Filtering keeps the original write index')
const storesBefore=JSON.stringify(model.modelValue)
ui.page.value=2;await nextTick();ui.search.value='門市 9';await nextTick();assert.equal(ui.rows.value.length,1)
model.schema=homeStoreListSchema(storeSchema,'中部');workbench.focused.value='';workbench.editing.value='';await nextTick()
assert.equal(ui.rows.value.length,3);assert.equal(ui.search.value,'');assert.equal(ui.page.value,1)
assert.equal(JSON.stringify(model.modelValue),storesBefore,'Changing region must not write store data')
const central=ui.rows.value[1];ui.choose(central,true)
ui.item(central.index,{...central.value,region:'南部',city:''});await nextTick()
assert.equal(ui.active.value.key,central.key,'Changing region keeps the editor open for city selection')
ui.item(central.index,{...ui.active.value.value,city:'高雄市'});await nextTick()
assert.equal(ui.active.value.value.city,'高雄市')
ui.cancelItem();await nextTick();assert.equal(JSON.stringify(model.modelValue),storesBefore,'Cancel restores the original region and city')
ui.choose(ui.rows.value[0],true);const movedIndex=ui.active.value.index
ui.item(movedIndex,{...ui.active.value.value,region:'南部',city:'高雄市'});await nextTick();await ui.back();await nextTick()
assert.equal(ui.page.value,1);assert(ui.active.value?.value.region==='中部','Returning selects a remaining store in this region')
assert.equal(JSON.stringify(model.modelValue.filter(s=>s.region==='北部')),JSON.stringify(storeRows.filter(s=>s.region==='北部')),'Other regions remain untouched')
model.schema=homeStoreListSchema(storeSchema,'南部');workbench.focused.value='';workbench.editing.value='';await nextTick()
assert.equal(ui.rows.value.length,1);assert.equal(ui.rows.value[0].index,movedIndex)
ui.add();await nextTick();assert.equal(ui.active.value.value.region,'南部');assert.equal(ui.active.value.value.city,'');assert.equal(ui.active.value.value.name,'新增門市')
ui.cancelItem();await nextTick();assert.equal(model.modelValue.length,10,'Cancel a new store removes only the new item')
model.schema=homeStoreListSchema(storeSchema,'離島');workbench.focused.value='';workbench.editing.value='';workbench.selection.value=null;await nextTick()
assert.equal(ui.rows.value.length,0);assert.equal(workbench.selection.value,null)
model.schema=homeStoreListSchema(storeSchema,'北部');workbench.focused.value='';await nextTick()
assert.equal(ui.search.value,'門市 9','Search is scoped to each region')
assert.equal(ui.rows.value.length,1)
const errorIndex=model.modelValue.findIndex(s=>s.region==='中部');errors.value=[{documentId:HOME_STORES_ID,path:'stores.'+errorIndex+'.name',message:'請填寫門市名稱'}];await nextTick();model.schema=homeStoreListSchema(storeSchema,'中部');workbench.focused.value='';workbench.editing.value='';await nextTick();assert.equal(ui.active.value.index,errorIndex,'A server error must open the original row after switching to its region');assert.equal(workbench.editing.value,HOME_STORES_ID+':stores');errors.value=[]
console.log('PASS: homepage store region counts, original write indexes, per-region search/page, cross-region editing and cancellation, new-store defaults, empty regions and other-region preservation')
scope.stop()
const nestedModel=reactive({modelValue:['一','二'],schema:{type:'array',item:{type:'string'},template:''},documentId:'nested',path:'paragraphs'}),nestedState=ref({}),nested={...context,defineProps:()=>nestedModel,defineEmits:()=>((_,v)=>nestedModel.modelValue=v),inject:(key,fallback)=>key==='cms-array-depth'?1:key==='cms-item-selections'?nestedState:fallback}
const nestedScope=effectScope();nestedScope.run(()=>runInNewContext(code,nested));nested.ui.add();await nextTick();assert.equal(nested.ui.active.value.index,2,'Nested text/image additions must open the new item');nested.ui.choose(nested.ui.rows.value[0]);nested.ui.move(0,1);await nextTick();assert.equal(nested.ui.active.value.value,'一','Moving a nested item must keep editing the same content');nestedScope.stop()
{
const pavilion=docs.find(d=>d.id==='data-brandPavilions'),pavilionBlocks=workbenchBlocks('pavilions',pageBlocks(pageEditors.find(p=>p.id==='pavilions'),docs)),savedBodies={[pavilion.id]:structuredClone(pavilion.body)},nextBodies=structuredClone(savedBodies)
const pavilionRow=nextBodies[pavilion.id].brandPavilions[0],hours=Object.keys(pavilionRow).find(k=>/hour|time/i.test(k));assert(hours);pavilionRow[hours]+='驗收'
const detail=pageChanges(pavilionBlocks,[pavilion],savedBodies,nextBodies);assert.equal(detail.length,1);assert.match(detail[0].label,/台北館/);assert(detail[0].label.includes('時間'));assert(!detail[0].label.includes(hours));assert.notEqual(detail[0].before,detail[0].after)
const impacts=changeImpacts(detail);assert.equal(impacts.length,2);assert(impacts.every(i=>/品牌館/.test(i.label)));assert(!impacts.some(i=>/影片/.test(i.label)))
const stored=structuredClone(pavilion);stored.publishedBody=structuredClone(pavilion.body);stored.body.brandPavilions[1].address+='先前修改'
const reviewingBodies={[pavilion.id]:structuredClone(stored.body)};reviewingBodies[pavilion.id].brandPavilions[0][hours]+='本次修改';const review=publishReview(pavilionBlocks,[stored],reviewingBodies);assert(review.current.length);assert(review.saved.some(c=>c.label.includes('台中館')));assert(!review.saved.some(c=>c.label.includes('台北館')))
reviewingBodies[pavilion.id].brandPavilions.reverse();const reorderedReview=publishReview(pavilionBlocks,[stored],reviewingBodies);assert(reorderedReview.current.some(c=>c.kind==='order'));assert(reorderedReview.saved.some(c=>c.label.includes('台中館')&&c.after.includes('先前修改')),'Reordering must never hide an older saved edit in another row')
stored.body.brandPavilions[0][hours]+='先前營業時間';const overwritten={[pavilion.id]:structuredClone(stored.body)};overwritten[pavilion.id].brandPavilions[0][hours]+='本次營業時間';const overwrittenReview=publishReview(pavilionBlocks,[stored],overwritten);assert(!overwrittenReview.saved.some(c=>c.label.includes('台北館')),'The same stable item field is shown once, using its current value')
const indexed=pageEditors.map(p=>{const b=workbenchBlocks(p.id,pageBlocks(p,docs));return{...p,title:p.name,blocks:b.map(block=>({...block,items:pageSearchItems(block,Object.fromEntries(docs.map(d=>[d.id,d.body])))}))}})
const direct=searchPages(indexed,'台北館');assert(direct.some(r=>r.page.id==='pavilions'&&r.item?.caption==='台北館'));assert(direct.every(r=>r.item?.scope==='data-brandPavilions:brandPavilions'))
const servicePages=pageEditors.filter(p=>p.section==='service').map(p=>pageSummary(p,[],docs))
const serviceCards=searchPages(servicePages,'')
assert.deepEqual(serviceCards.map(r=>r.page.title),['服務流程','案例門市','門市案例'])
const publicServiceMenu=docs.find(d=>d.id==='view-components-SiteHeader').body.leftNav.find(item=>item.label==='門市與服務')
assert.deepEqual(serviceCards.slice(0,2).map(r=>r.page.href),publicServiceMenu.children.filter(item=>['/service-process','/gallery'].includes(item.to)).map(item=>item.to),'Service page cards follow the website submenu order')
const caseCard=serviceCards.find(result=>result.page.id===storeCasesPageId),storeDoc=docs.find(d=>d.id==='data-storeCases')
assert.equal(caseCard.page.thumbnail,storeDoc.body.storeCases[0].images[0])
const storeManagement=caseCard.page.blocks.find(b=>b.name==='案例管理'),storeRows=storeManagement.fields.find(f=>f.path==='storeCases')
assert.equal(storeRows.schema.rowImage,'images')
assert.equal(storeRows.schema.item.fields.images.label,'頁首輪播圖片')
assert.equal(storeRows.schema.item.fields.article.item.fields.images.label,'文章段落圖片')
{
 const selected={documentId:'data-storeCases',path:'storeCases',index:0,value:storeDoc.body.storeCases[0]}
 const original=structuredClone(selected.value)
 const carousel=storeCaseContentPosition(storeManagement,selected,'storeCases.0.images.2')
 assert.equal(carousel.kind,'store-case-carousel');assert.equal(carousel.photoIndex,2)
 assert.equal(carousel.previewPage,'/gallery/'+selected.value.slug+'#case-carousel')
 const story=storeCaseContentPosition(storeManagement,selected,'storeCases.0.article.0.images.1')
 assert.equal(story.kind,'store-case-story');assert.equal(story.sectionIndex,0);assert.equal(story.photoIndex,1)
 assert.equal(story.previewPage,'/gallery/'+selected.value.slug+'#case-article-images-1')
 assert.equal(storeCaseContentPosition(storeManagement,selected,'storeCases.0.article.1.title').previewPage,'/gallery/'+selected.value.slug+'#case-article-2')
 assert.equal(storeCaseContentPosition(storeManagement,selected,'storeCases.1.images'),storeManagement,'A stale field from another case cannot select the wrong photo')
 const noImages=structuredClone(selected);delete noImages.value.article[1].images
 assert.equal(storeCaseContentPosition(storeManagement,noImages,'storeCases.0.article.1.images').previewPage,'/gallery/'+selected.value.slug+'#case-article-2','An empty photo group links to its existing article section')
 assert.deepEqual(selected.value,original,'Position changes never modify images or article data')
 for(const [path,mode,anchor]of [['contact.lineUrl','line','case-line-link'],['contact.mapUrl','map','case-map-link'],['contact.phone','phone','case-phone-link'],['contact.reservationUrl','unused','case-store-title']]){
  const position=storeCaseContentPosition(storeManagement,selected,'storeCases.0.'+path,storeDoc.body.storeCases)
  assert.equal(position.kind,'store-case-links');assert.equal(position.linkMode,mode)
  assert.equal(position.previewPage,'/gallery/'+selected.value.slug+'#'+anchor)
 }
 const recommendation=storeCaseContentPosition(storeManagement,selected,'storeCases.0.reservationUrl',storeDoc.body.storeCases)
 assert.equal(recommendation.previewPage,'/gallery/'+storeDoc.body.storeCases[1].slug+'#related-cases-title','A recommendation must be located on another case page, not the selected case itself')
 assert.equal(storeCaseRecommendationDestination({reservationUrl:'/backup',contact:{lineUrl:'/line',reservationUrl:'/unused'}}),'/line')
 assert.equal(storeCaseRecommendationDestination({reservationUrl:'/backup',contact:{lineUrl:'',reservationUrl:'/unused'}}),'/backup','Clearing LINE must enable the existing fallback instead of making an empty link')
 assert.equal(storeCaseRecommendationDestination({contact:{reservationUrl:'/unused'}}),'','The unused legacy field cannot become an accidental booking destination')
}
assert.equal(blockThumbnail(storeManagement,{[storeDoc.id]:storeDoc.body}),storeDoc.body.storeCases[0].images[0])
for(const row of storeDoc.body.storeCases){
 assert.equal(itemThumbnail(row,storeRows.schema),row.images[0],'Case editor thumbnails must match the public case photo, not the storefront cover')
 assert.notEqual(itemThumbnail(row,storeRows.schema),row.cover)
}
const noCasePhotos=structuredClone(storeDoc.body);noCasePhotos.storeCases.forEach(row=>row.images=[])
assert.equal(blockThumbnail(storeManagement,{[storeDoc.id]:noCasePhotos}),'','Missing case photos cannot silently borrow storefront covers')
assert.equal(itemThumbnail({...storeDoc.body.storeCases[0],images:[]},storeRows.schema),'')
const sharedSections=['頁面共用設定']
assert.deepEqual(caseCard.page.blocks.filter(b=>!b.secondary).map(b=>b.name),['主視覺標題','麵包屑編輯設定','案例管理',...sharedSections])
assert.equal(storeRows.label,'案例清單')
assert.equal(storeRows.schema.searchLabel,'搜尋案例名稱')
for(const [oldName,name] of [['門市管理','案例管理']]){
 const block=caseCard.page.blocks.find(b=>b.name===name)
 assert(block.aliases.includes('store-cases:'+oldName),'Previous bookmarked block links remain usable')
 assert.equal(storeCaseRedirect({sitePage:'stores',block:'stores:'+oldName}).query.block,'store-cases:'+name)
}
const sharedCase=caseCard.page.blocks.find(b=>b.name==='頁面共用設定')
assert.deepEqual(sharedCase.fields.map(f=>f.path).sort(),['metaLabels','copy.field1','copy.storeBookingDestination',...Array.from({length:8},(_,i)=>'copy.text'+(i+2))].sort())
assert(!caseCard.page.blocks.some(b=>['案例規格','顧客評論'].includes(b.name)),'Shared specifications and review settings must have a single edit location')
const examples={storeCaseExamples:{'store-booking':{slug:'booking-case'},'store-contact-booking':{slug:'contact-case'},'store-navigation':{slug:'navigation-case'},'store-info':{slug:'spec-case'},'store-reviews':{slug:'review-case'}},storeCaseFieldExamples:{'copy.text5':{slug:'line-case',anchor:'case-line-link'},'metaLabels.style':{slug:'style-case',anchor:'case-spec-title'}}}
for(const [name,section]of Object.entries(storeCaseSharedSections)){
 const preview=storeCaseSharedPosition(sharedCase,examples,name)
 assert.equal(preview.name,name);assert.equal(preview.kind,section.kind)
 assert.deepEqual(preview.fields.map(f=>f.path).sort(),[...section.paths].sort())
 assert.equal(preview.previewPage,'/gallery/'+examples.storeCaseExamples[section.kind].slug+'#'+section.anchor)
 for(const alias of [name,...section.aliases]){
  assert.equal(storeCaseSharedGroup('store-cases:'+alias),name)
  assert(sharedCase.aliases.includes('store-cases:'+alias))
  const redirect=storeCaseRedirect({sitePage:'stores',block:'stores:'+alias})
  assert.equal(redirect.query.block,'store-cases:'+alias)
  assert.equal(storeCaseSharedPosition(sharedCase,examples,'',redirect.query.block).name,name)
 }
}
assert.equal(storeCaseSharedPosition(sharedCase,examples).name,'上方到店預約')
for(const [field,slug,anchor]of [['copy.text5','line-case','case-line-link'],['metaLabels.style','style-case','case-spec-title']]){
 const preview=storeCaseSharedPosition(sharedCase,examples,'案例規格','',field)
 assert.equal(preview.previewPage,'/gallery/'+slug+'#'+anchor);assert.equal(preview.previewCaseSlug,slug)
}
assert.equal(storeCaseSharedPosition(sharedCase,examples,'顧客評論','','copy.text5').previewPage,'/gallery/review-case#case-reviews-title','A previous field cannot redirect another group')
assert.equal(storeCaseSharedPosition(sharedCase,examples,'上方到店預約','store-cases:上一篇與下一篇').name,'上方到店預約','Current field focus overrides a legacy bookmark')
assert.equal(storeCaseRedirect({sitePage:'stores',legacy:'view-pages-gallery-slug-'}).query.block,'store-cases:頁面共用設定')
const listPage=servicePages.find(page=>page.id==='stores')
assert(!listPage.blocks.some(b=>sharedSections.includes(b.name)||b.name==='案例管理'))
assert.deepEqual(searchResultLink(searchPages(servicePages,'門市案例')[0],{section:'service',q:'門市案例'}).query,{section:'service',q:'門市案例',sitePage:storeCasesPageId})
for(const name of sharedSections)assert.equal(storeCaseRedirect({sitePage:'stores',block:'stores:'+name}).query.block,storeCasesPageId+':'+name)
const oldStoreLink={section:'service',sitePage:'stores',q:'安康店',page:'2',block:'stores:門市與案例',list:'data-storeCases:storeCases',item:storeDoc.body.storeCases[0].slug}
assert.deepEqual(storeCaseRedirect(oldStoreLink).query,{...oldStoreLink,sitePage:storeCasesPageId,block:storeCasesPageId+':案例管理'})
assert.equal(storeCaseRedirect({sitePage:'stores',block:'stores:區域與縣市'}),undefined)
for(const name of ['主視覺標題','麵包屑編輯設定']){
 assert.equal(storeCaseRedirect({sitePage:'stores',block:'stores:'+name}),undefined,'Current store-list sections cannot be redirected to case-detail sections with the same name')
 for(const detail of [{legacy:'view-pages-gallery-slug-'},{list:'data-storeCases:storeCases'}])assert.equal(storeCaseRedirect({sitePage:'stores',block:'stores:'+name,...detail}).query.block,'store-cases:'+name,'Explicit legacy case links must still reach their original case-detail section')
}
const changedRegion=structuredClone(storeDoc.body)
changedRegion.regionCities['北部'].reverse()
checkPageBody(listPage,storeDoc.id,storeDoc.body,changedRegion,storeDoc.schema)
assert.throws(()=>checkPageBody(caseCard.page,storeDoc.id,storeDoc.body,changedRegion,storeDoc.schema),/目前頁面以外/)
const changedCase=structuredClone(storeDoc.body)
changedCase.storeCases[0].title='門市案例內容測試'
checkPageBody(caseCard.page,storeDoc.id,storeDoc.body,changedCase,storeDoc.schema)
assert.throws(()=>checkPageBody(listPage,storeDoc.id,storeDoc.body,changedCase,storeDoc.schema),/目前頁面以外/)
const crossPageReview=publishReview(caseCard.page.blocks,[{...storeDoc,body:changedRegion,publishedBody:storeDoc.body}],{[storeDoc.id]:changedRegion})
assert(crossPageReview.saved.length&&crossPageReview.saved.every(c=>c.location==='案例門市 › 區域與縣市'))
for(const page of [listPage,caseCard.page])assert(!page.unpublishIds.includes(storeDoc.id))
for(const id of ['news-latest','news-activities','news-video'])for(const block of indexed.find(p=>p.id===id).blocks)for(const i of block.items)assert(docs.find(d=>d.id==='news-articles').body.items.find(row=>itemKey(row)===i.key).summary.category===id.slice(5),'Search cannot leak other categories into a page')
const media=pageMedia(docs.filter(d=>pageEditors[0].ids.includes(d.id)),Object.fromEntries(docs.map(d=>[d.id,d.body])));assert(media.length);assert(media.every(i=>i.label&&!/copy\./.test(i.label)));assert.equal(new Set(media.map(i=>i.src)).size,media.length)
}
console.log('PASS: actual-name item search, category scoping, exact before/after values and changed-document impacts, other saved changes, isolated item cancellation after reorder/reopen, new-item cancellation, deep-link pagination and page media descriptions')

console.log('PASS: all page editors retain every field and old link; screenshot home order; list selection/edit/focus; custom case insertion sorting, drag scope, cross-page movement, search/busy guards and visibility toggles')

// Public status and pending counts reflect content, never version numbers or a draft switch.
const article=structuredClone(newsDoc.body.items[0]),publishedDoc={id:newsDoc.id,publishedBody:{items:[structuredClone(article)]}}
assert.equal(itemPublication(publishedDoc,'items',article,0).label,'官網已刊登')
assert.equal(itemPublication(publishedDoc,'items',{...article,id:'new-item'},0).label,'尚未刊登')
const futureHidden={...article,enabled:false};assert.equal(itemPublication(publishedDoc,'items',futureHidden,0).label,'有待更新修改');assert(itemPublication(publishedDoc,'items',futureHidden,0).visible,'The current website remains visible until publication')
assert(!itemPublication({...publishedDoc,publishedBody:{items:[{...article,enabled:false}]}},'items',article,0).visible)
assert.equal(itemPublication({...publishedDoc,publishedBody:null},'items',article,0).label,'尚未刊登')
assert.equal(itemWebsitePath(newsDoc.id,article),'/news/latest/'+article.slug)
const newsPage=pageEditors.find(p=>p.id==='news-latest'),newsBlocks=workbenchBlocks(newsPage.id,pageBlocks(newsPage,[newsDoc])),pub={[newsDoc.id]:structuredClone(newsDoc.body)},draft=structuredClone(pub)
assert(!hasPageChanges(newsBlocks,pub,draft))
draft[newsDoc.id].items.find(i=>i.summary.category==='activities').summary.title+='其他分類的草稿'
assert(!hasPageChanges(newsBlocks,pub,draft),'Another news category must not count toward this page')
draft[newsDoc.id].items.find(i=>i.summary.category==='latest').summary.title+='本頁的草稿';assert(hasPageChanges(newsBlocks,pub,draft))
const newsMedia=pageMedia([newsDoc],pub,newsBlocks)
for(const i of newsDoc.body.items)assert.equal(newsMedia.some(m=>m.src===i.summary.cover),i.summary.category==='latest','Page images must respect the active category')
assert(newsMedia.every(m=>m.caption&&m.purpose&&!m.label.includes(' › ')&&m.location));const punctuated=structuredClone(pub);punctuated[newsDoc.id].items[0].summary.title='新品｜品牌故事';assert(pageMedia([newsDoc],punctuated,newsBlocks).some(m=>m.caption==='新品｜品牌故事'&&m.purpose==='列表卡片圖片'))
assert.equal(articleDateLabel('2026-11-17'),'NOV 17, 2026')
const standard={...article,summary:{...article.summary,displayDate:'JUN 15, 2026'}},dated=updateArticleField(standard,'summary.publishedAt','2026-11-17');assert.equal(dated.summary.displayDate,'NOV 17, 2026');assert.equal(standard.summary.displayDate,'JUN 15, 2026')
const custom=structuredClone(article);custom.summary.displayDate='活動期間依門市公告';assert.equal(updateArticleField(custom,'summary.publishedAt','2026-11-17').summary.displayDate,'活動期間依門市公告')
const distinct=updateArticleField(article,'summary.cover','/changed.webp');assert.equal(distinct.detail.cover.src,article.detail.cover.src,'A separate article image must never be overwritten')
const noCover=structuredClone(article);noCover.detail={};assert.equal(updateArticleField(noCover,'summary.cover','/changed.webp').detail.cover.src,'/changed.webp')
const sameCover=structuredClone(article);sameCover.detail.cover.src=sameCover.summary.cover;assert.equal(updateArticleField(sameCover,'summary.cover','/changed.webp').detail.cover.src,'/changed.webp')
const newsTask=pageTaskLink([{...newsPage,blocks:newsBlocks}],newsPage.id,'news-articles:items',true,{q:'原搜尋',page:'2'});assert.equal(newsTask.query.block,newsBlocks.find(b=>b.fields.some(f=>f.documentId==='news-articles')).id);assert.equal(newsTask.query.create,'news-articles:items');assert.equal(newsTask.query.q,'原搜尋');assert.equal(newsTask.query.page,'2')

console.log('PASS: published-vs-draft status, category-scoped pending/media, preserved custom dates and images, direct task links and one-shot creation')

const identical=workspaceSummariesFromRows([{id:'data-kitchenSeries',body:'{"title":"相同內容"}',publishedBody:'{"title":"相同內容"}',draftId:'new-version',publishedId:'old-version'}]);assert.equal(identical.find(w=>w.ids.includes('data-kitchenSeries')).pending,false,'Equal content in different versions must never create a pending task')
const articleSource=await readFile(new URL('../components/admin/AdminArticleFields.vue',import.meta.url),'utf8'),articleProps=reactive({modelValue:structuredClone(article),schema:editingSchema(newsDoc.schema,newsDoc.id).fields.items.item,documentId:newsDoc.id,path:'items.0'}),articleContext={computed,valueAt,updateArticleField,defineProps:()=>articleProps,defineEmits:()=>((_,value)=>articleProps.modelValue=value)}
runInNewContext(ts.transpileModule(articleSource.match(/<script setup[^>]*>([\s\S]*?)<\/script>/)[1].replace(/^import .*$/gm,'')+'\nthis.ui={main,extra,field,update};',{compilerOptions:{target:ts.ScriptTarget.ES2022}}).outputText,articleContext)
const articleUi=articleContext.ui;assert.equal(articleUi.main.value[0],'summary.title');assert.equal(articleUi.field('summary.publishedAt').inputType,'date');assert.equal(articleUi.field('detail.sections').newItemLabel,'段落')
for(const group of ['summary','detail'])for(const key of Object.keys(articleProps.schema.fields[group].fields)){if(key==='category')continue;const path=group+'.'+key;assert([...articleUi.main.value,...articleUi.extra.value].includes(path),'Every original article setting must remain reachable: '+path)}
assert(!articleUi.extra.value.includes('slug'));const oldDetail=JSON.stringify(articleProps.modelValue.detail);articleUi.update('summary.title','新標題');assert.equal(JSON.stringify(articleProps.modelValue.detail),oldDetail,'Editing title must preserve a custom image description and all existing body content')
console.log('PASS: identical-version workspace counts and all original article settings remain reachable without changing custom content')

assert(sameContent({title:'相同',image:'/a.jpg'},{image:'/a.jpg',title:'相同'}),'Object key order is not a content change');assert(!sameContent(['甲','乙'],['乙','甲']),'Visible list order remains a real change')

{
 const page=pageEditors.find(p=>p.id==='service'),document=docs.find(d=>d.id===serviceHeadingDocument),before=structuredClone(document.body)
 const blocks=pageBlocks(page,docs),intro=blocks.find(b=>b.name==='服務流程')
 assert.deepEqual(intro.fields.filter(f=>f.documentId===serviceHeadingDocument&&f.path!=='copy.text6').map(sourceFieldLabel),['區塊英文標籤','區塊中文主標題','區塊英文主標題'])
 assert(!blocks.some(b=>b.fields.some(f=>f.documentId===serviceHeadingDocument&&['copy.text3','copy.text4','copy.text5'].includes(f.path))))
 assert.equal(pageFieldValue({[document.id]:before},{documentId:document.id,path:'copy.englishLabel'}),'Service Process')
 assert.equal(serviceHeading(before.copy).englishTitle,before.copy.text3+before.copy.text4+before.copy.text5)
 const after=structuredClone(before);Object.assign(after.copy,{englishLabel:'SERVICE STEPS',text2:'專業服務每一步',englishTitle:'Design Your Dream Kitchen'})
 checkPageBody(page,document.id,before,after,document.schema);validate(after,document.schema)
 const changes=pageChanges(blocks,[document],{[document.id]:before},{[document.id]:after})
 assert.equal(changes.length,3)
 assert.equal(changes.find(c=>c.path==='copy.englishTitle').before,serviceHeading(before.copy).englishTitle)
 assert(changes.every(c=>c.impacts.some(i=>i.href==='/service-process#service-intro-title')))
 for(const key of ['text3','text4','text5'])assert.equal(after.copy[key],before.copy[key])
 assert.equal(serviceHeading({englishLabel:'',englishTitle:''}).englishTitle,'')
 assert.equal(headingFieldLabel('區塊英文主標題'),'區塊英文主標題')
 assert.equal(headingFieldLabel('區塊英文主標題（第二段）'),'區塊英文主標題（第二段）')
 assert.deepEqual(document.body,before)
 console.log('PASS service title labels, editable original rail label, combined legacy English title, preserved old fields, scoped review and immutable fallback')
}

{
 const page=pageEditors.find(p=>p.id==='stores'),document=docs.find(d=>d.id==='view-pages-gallery-index'),blocks=workbenchBlocks('stores',pageBlocks(page,docs))
 assert.deepEqual(blocks.filter(b=>!b.secondary).slice(0,3).map(b=>b.name),['主視覺標題','麵包屑編輯設定','地區篩選列'])
 const trail=blocks.find(b=>b.name==='麵包屑編輯設定')
 assert.deepEqual(trail.fields.map(f=>f.path),['copy.breadcrumbHome','copy.breadcrumbList'])
 assert.equal(trail.anchor,'gallery-breadcrumb');assert.equal(trail.href,'/gallery#gallery-breadcrumb')
 assert.deepEqual(storeBreadcrumb({}),{breadcrumbHome:'首頁',breadcrumbList:'案例門市'})
 assert.deepEqual(storeBreadcrumb({breadcrumbHome:' ',breadcrumbList:''}),storeBreadcrumb({}))
 const before=structuredClone(document.body),after=structuredClone(before);Object.assign(after.copy,{breadcrumbHome:'網站首頁',breadcrumbList:'體驗門市'})
 checkPageBody(page,document.id,before,after,document.schema);validate(after,document.schema)
 const changes=pageChanges(blocks,[document],{[document.id]:before},{[document.id]:after})
 assert.equal(changes.length,2);assert(changes.every(c=>c.impacts.some(i=>i.href==='/gallery#gallery-breadcrumb')))
 assert.deepEqual(document.body,before)
}

{
 const page=pageEditors.find(p=>p.id===storeCasesPageId),document=docs.find(d=>d.id==='view-pages-gallery-slug-'),blocks=workbenchBlocks(page.id,pageBlocks(page,docs))
 assert.deepEqual(blocks.filter(b=>!b.secondary).slice(0,3).map(b=>b.name),['主視覺標題','麵包屑編輯設定','案例管理'])
 assert.deepEqual(blocks.find(b=>b.name==='主視覺標題').fields.map(f=>f.path),['copy.heroTitle'])
 assert.deepEqual(blocks.find(b=>b.name==='麵包屑編輯設定').fields.map(f=>f.path),['copy.breadcrumbHome','copy.breadcrumbParent','copy.breadcrumbDetail'])
 assert.deepEqual(storeCaseBreadcrumb({}),{breadcrumbHome:'首頁',breadcrumbParent:'案例門市',breadcrumbDetail:'門市案例'})
 const before=structuredClone(document.body),after=structuredClone(before);Object.assign(after.copy,{heroTitle:'門市體驗案例',breadcrumbHome:'網站首頁',breadcrumbParent:'體驗門市',breadcrumbDetail:'案例介紹'})
 checkPageBody(page,document.id,before,after,document.schema);validate(after,document.schema)
 const changes=pageChanges(blocks,[document],{[document.id]:before},{[document.id]:after})
 assert.equal(changes.length,4);assert(changes.every(c=>c.impacts.some(i=>i.href.startsWith('/gallery/case10#store-case-'))))
 assert.deepEqual(document.body,before)
}

const heroSnapshot=JSON.stringify(docs),heroSettings=[]
for(const page of pageEditors){
 const bs=pageBlocks(page,docs),hero=bs.find(b=>b.id===page.id+':主視覺標題')
 if(!hero)continue
 assert.equal(hero.displayName,'主視覺設定');assert(hero.heroEditing.description.includes('不必'))
 assert(searchPages([{title:page.name,blocks:bs}],page.name+' 主視覺設定').some(r=>r.block?.id===hero.id),'Search must locate the new visible entry while preserving legacy names')
 const {mode,documentId,path,scope}=hero.heroEditing
 assert(scope&&path&&documentId)
 if(mode==='page')assert(hero.fields.some(f=>f.documentId===documentId&&f.path===path&&f.schema.format==='media'))
 else{
  const target=pageBlocks(pageEditors.find(p=>p.id==='visuals'),docs).find(b=>b.id===hero.heroEditing.block)
  const field=target.fields.find(f=>f.documentId===documentId&&f.path===path)
  assert.equal(field.schema.format,'media');assert(field.schema.help.includes(scope))
  assert(!hero.fields.some(f=>f.documentId===documentId&&f.path===path),'Do not duplicate a shared image into individual page write scopes')
 }
 heroSettings.push(mode)
}
assert.equal(heroSettings.length,21);assert.equal(heroSettings.filter(mode=>mode==='page').length,4)
assert.equal(JSON.stringify(docs),heroSnapshot,'Hero guidance must never change source data, schemas or images')
console.log('PASS 21 clear hero editors, four existing page images, 17 shared image shortcuts, explicit impact scopes and unchanged source data')

const partnerDoc=docs.find(d=>d.id===franchisePartnersDocument),partnerPage=pageEditors.find(p=>p.id==='franchise'),partnerBlock=franchise.find(b=>b.id==='franchise:加盟夥伴真實分享'),partnerBefore=JSON.stringify(partnerDoc)
assert.equal(partnerBlock.kind,'franchise-partners')
assert.deepEqual(franchisePartnersHeading(),{partnersEnglishLabel:'Our Partners',partnersChineseTitle:'加盟夥伴真實分享',partnersEnglishTitleFirst:'Here From Our',partnersEnglishTitleSecond:'Franchise Partners'})
for(const[key,field]of Object.entries(franchisePartnerHeadingFields)){
 const f=partnerBlock.fields.find(f=>f.path==='copy.'+key);assert.equal(f.label,field.label);assert.equal(pageFieldValue(previewBodies,f),field.fallback)
 const edited=structuredClone(partnerDoc.body);edited.copy[key]='測試自訂標題';validate(edited,partnerDoc.schema);checkPageBody(partnerPage,partnerDoc.id,partnerDoc.body,edited,partnerDoc.schema)
 assert.equal(franchisePartnersHeading(edited.copy)[key],'測試自訂標題');assert.equal(franchisePartnerAnchor(f.path),field.anchor)
 const changes=pageChanges(franchise,[partnerDoc],{[partnerDoc.id]:partnerDoc.body},{[partnerDoc.id]:edited});assert.equal(changes.length,1);assert.equal(changes[0].path,f.path)
}
assert.equal(pageChanges(franchise,[partnerDoc],{[partnerDoc.id]:partnerDoc.body},{[partnerDoc.id]:effectiveFranchisePartnersBody(partnerDoc.id,partnerDoc.body)}).length,0,'Unstored original fallback headings must not create false pending changes')
assert.equal(franchisePartnersHeading({partnersChineseTitle:''}).partnersChineseTitle,'','Explicit empty content must be retained')
assert(!partnerBlock.fields.some(f=>f.path==='copy.field17'),'The duplicated accessible video name must not remain editable')
assert(partnerDoc.schema.fields.copy.fields.field17.hidden)
assert.equal(franchisePartnerVideoTitle({field17:'舊獨立影片名稱',partnersChineseTitle:'目前區塊標題'}),'目前區塊標題')
for(const value of [undefined,'','   '])assert.equal(franchisePartnerVideoTitle({partnersChineseTitle:value}),'加盟夥伴真實分享','An empty visible heading must not create an unnamed video player')
const oldVideoNameEdit=structuredClone(partnerDoc.body);oldVideoNameEdit.copy.field17='不可再獨立編輯'
assert.throws(()=>checkPageBody(partnerPage,partnerDoc.id,partnerDoc.body,oldVideoNameEdit,partnerDoc.schema),/固定資料|頁面以外/)
const partnerTitleEdit=structuredClone(partnerDoc.body);partnerTitleEdit.copy.partnersChineseTitle='加盟夥伴分享測試'
const partnerTitleChanges=pageChanges(franchise,[partnerDoc],{[partnerDoc.id]:partnerDoc.body},{[partnerDoc.id]:partnerTitleEdit})
assert.deepEqual(partnerTitleChanges[0].impacts.map(t=>t.href),['/franchising/intro#franchise-partners-chinese-title','/franchising/intro#franchise-partners-video'])
assert.equal(partnerTitleEdit.copy.field17,partnerDoc.body.copy.field17,'Keep the original stored video name without rewriting it')
assert.equal(franchisePartnerAnchor('franchiseVideoId'),'franchise-partners-video');assert.equal(franchisePartnerAnchor('franchiseTestimonials.1.quote'),'franchise-partner-1')
assert.equal(JSON.stringify(partnerDoc),partnerBefore,'No fallback headings may be written into original documents or schemas')
console.log('PASS editable original partner headings, exact fields and anchors, isolated changes, no phantom defaults, explicit blanks and unchanged source')

const advantagesBlock=franchise.find(b=>b.id==='franchise:專業品牌實力'),advantagesDoc=docs.find(d=>d.id==='view-pages-franchising-intro'),advantagesSnapshot=JSON.stringify(docs)
assert.equal(advantagesBlock.kind,'franchise-advantages')
for(const[key,field]of Object.entries(franchiseAdvantageHeadingFields)){
 const f=advantagesBlock.fields.find(f=>f.path==='copy.'+key);assert.equal(f.label,field.label);assert.equal(pageFieldValue(previewBodies,f),advantagesDoc.body.copy[key]??field.fallback)
 const edited=structuredClone(advantagesDoc.body);edited.copy[key]='自訂品牌實力標題';validate(edited,advantagesDoc.schema);checkPageBody(partnerPage,advantagesDoc.id,advantagesDoc.body,edited,advantagesDoc.schema)
 const changes=pageChanges(franchise,[advantagesDoc],{[advantagesDoc.id]:advantagesDoc.body},{[advantagesDoc.id]:edited});assert.equal(changes.length,1);assert.equal(changes[0].path,f.path)
 assert.equal(franchiseAdvantageAnchor(f.path),field.anchor);assert.equal(franchiseAdvantagesHeading(edited.copy)[key],'自訂品牌實力標題')
}
assert.equal(advantagesBlock.fields.find(f=>f.path==='copy.text31').label,'卡片編號後的文字')
const originalCards=previewBodies['data-franchise'].franchiseAdvantages
assert.equal(originalCards.length,6)
for(const[index,row]of originalCards.entries())for(const[part,suffix]of [['image','image'],['title','title'],['summary','summary'],['features.0.label','feature-0']])assert.equal(franchiseAdvantageAnchor('franchiseAdvantages.'+index+'.'+part,{index,value:row},originalCards),'franchise-advantage-'+row.id+'-'+suffix)
assert.equal(franchiseAdvantageAnchor('copy.text31',{index:4,value:originalCards[4]},originalCards),'franchise-advantage-'+originalCards[4].id+'-meta')
assert.equal(pageChanges(franchise,[advantagesDoc],{[advantagesDoc.id]:advantagesDoc.body},{[advantagesDoc.id]:effectiveFranchiseAdvantagesBody(advantagesDoc.id,advantagesDoc.body)}).length,0)
assert.equal(franchiseAdvantagesHeading({advantagesChineseTitle:''}).advantagesChineseTitle,'')
assert.equal(JSON.stringify(docs),advantagesSnapshot)
console.log('PASS four canonical advantage heading labels, preserved original fallbacks, isolated valid edits, six stable card locations, shared metadata and unchanged source')

const invitation=franchise.find(b=>b.id==='franchise:加盟邀請'),invitationDoc=docs.find(d=>d.id==='view-pages-franchising-intro'),formDoc=docs.find(d=>d.id==='data-franchise'),invitationSnapshot=JSON.stringify(docs)
assert.deepEqual(invitation.fields.filter(f=>!f.schema.advanced).map(f=>f.path),['copy.text32','copy.invitationEnglishTitle','copy.text35','copy.text36','FRANCHISE_FORM_URL','images.asset_b3dcb152'],'Invitation controls keep the original banner order and include the background image')
assert.equal(invitation.kind,'franchise-invitation');assert(!invitation.fields.some(f=>['copy.text33','copy.text34'].includes(f.path)))
const unified=invitation.fields.find(f=>f.path==='copy.invitationEnglishTitle');assert.equal(unified.label,'區塊英文主標題')
assert.equal(pageFieldValue(previewBodies,unified),invitationDoc.body.copy.text33+invitationDoc.body.copy.text34)
const originalHeading=franchiseInvitationHeading(invitationDoc.body.copy);assert.equal(originalHeading.lead,invitationDoc.body.copy.text33);assert.equal(originalHeading.accent,invitationDoc.body.copy.text34)
const combined=structuredClone(invitationDoc.body);combined.copy.invitationEnglishTitle='Partner With SAKURA KITCHEN';validate(combined,invitationDoc.schema);checkPageBody(partnerPage,invitationDoc.id,invitationDoc.body,combined,invitationDoc.schema)
assert.equal(combined.copy.text33,invitationDoc.body.copy.text33);assert.equal(combined.copy.text34,invitationDoc.body.copy.text34)
assert.equal(pageChanges(franchise,[invitationDoc],{[invitationDoc.id]:invitationDoc.body},{[invitationDoc.id]:combined}).length,1)
assert.equal(pageChanges(franchise,[invitationDoc],{[invitationDoc.id]:invitationDoc.body},{[invitationDoc.id]:effectiveFranchiseInvitationBody(invitationDoc.id,invitationDoc.body)}).length,0)
assert.equal(franchiseInvitationHeading({...invitationDoc.body.copy,invitationEnglishTitle:''}).title,'')
const alias=invitation.fields.find(f=>f.aliasOf);assert.equal(alias.documentId,'data-franchise');assert.equal(alias.path,'FRANCHISE_FORM_URL');assert(alias.schema.help.includes('同步'))
{
const hero=franchise.find(block=>block.id==='franchise:主視覺標題')
const heroSnapshot=JSON.stringify(hero),heroFields=hero.fields.filter(field=>!field.schema.advanced)
const heroGroups=franchiseHeroGroups(hero,heroFields)
assert.deepEqual(heroGroups.map(group=>group.id),['franchise-hero-copy','franchise-hero-apply','franchise-hero-seminar','franchise-hero-store-image'])
assert.deepEqual(heroGroups.slice(1,3).map(group=>group.title),['申請加盟按鈕文字與連結','加盟說明會按鈕文字與連結'])
assert.deepEqual(heroGroups.slice(1,3).map(group=>group.fields.map(field=>field.path)),[['copy.text9','FRANCHISE_FORM_URL'],['copy.text13','copy.field12']])
assert.deepEqual(heroGroups.slice(1,3).map(group=>group.fields.map(field=>field.label)),[['按鈕文字','按鈕連結'],['按鈕文字','按鈕連結']])
assert.deepEqual(hero.fields.filter(field=>['copy.text7','copy.text8'].includes(field.path)).map(field=>field.label),['介紹文字（第一段）','介紹文字（第二段）'])
assert.deepEqual(new Set(heroGroups.flatMap(group=>group.fields)),new Set(heroFields),'Grouping must keep every original field exactly once')
assert.equal(heroGroups.flatMap(group=>group.fields).length,heroFields.length)
assert.deepEqual(franchiseHeroGroups(invitation,invitation.fields),[],'Other franchise blocks keep their existing form')
assert.deepEqual(franchiseHeroGroups(hero,[]),[])
assert.deepEqual(franchiseHeroGroups(hero,[heroFields.find(field=>field.path==='copy.field12')])[0].fields.map(field=>field.path),['copy.field12'],'Older partial schemas retain the remaining destination')
assert(hero.fields.find(field=>field.path==='FRANCHISE_FORM_URL').schema.help.includes('總部支援'))
assert.equal(JSON.stringify(hero),heroSnapshot,'Form grouping cannot mutate field schemas or values')
}
const changedForm={...formDoc.body,FRANCHISE_FORM_URL:'/franchising/form?source=invitation'};checkPageBody(partnerPage,formDoc.id,formDoc.body,changedForm,formDoc.schema)
const sharedChanges=pageChanges(franchise,[formDoc],{[formDoc.id]:formDoc.body},{[formDoc.id]:changedForm});assert.equal(sharedChanges.length,1);assert.equal(sharedChanges[0].path,'FRANCHISE_FORM_URL')
assert.equal(franchiseInvitationAnchor('FRANCHISE_FORM_URL'),'franchise-invitation-action');assert.equal(JSON.stringify(docs),invitationSnapshot)
console.log('PASS single invitation title, untouched legacy segments/colors, original shared URL alias, one real change and no phantom defaults')

{
 const block=franchise.find(b=>b.id==='franchise:品牌信賴'),doc=docs.find(d=>d.id===franchiseMarketingDocument),page=pageEditors.find(p=>p.id==='franchise'),snapshot=JSON.stringify(docs)
 assert.equal(block.kind,'franchise-marketing')
 for(const[key,f]of Object.entries(franchiseMarketingHeadingFields)){
  const field=block.fields.find(field=>field.path==='copy.'+key);assert.equal(field.label,f.label);assert.equal(pageFieldValue(previewBodies,field),doc.body.copy[key]??f.fallback)
  const edited={...doc.body,copy:{...doc.body.copy,[key]:'自訂標題'}};validate(edited,doc.schema);checkPageBody(page,doc.id,doc.body,edited,doc.schema)
  const changes=pageChanges(franchise,[doc],{[doc.id]:doc.body},{[doc.id]:edited});assert.equal(changes.length,1);assert.equal(changes[0].path,field.path);assert.equal(franchiseMarketingAnchor(field.path),f.anchor)
  assert.equal(franchiseMarketingHeading({[key]:''})[key],'')
 }
 assert.equal(pageChanges(franchise,[doc],{[doc.id]:doc.body},{[doc.id]:effectiveFranchiseMarketingBody(doc.id,doc.body)}).length,0)
 assert.deepEqual(franchiseMarketingParts('Celebrity Stories'),['Celebrity ','Stories']);assert.deepEqual(franchiseMarketingParts('Of Inspired Living',true),[' Of Inspired ','Living'])
 for(let i=0;i<5;i++)for(const part of ['image','shortTitle','title'])assert.equal(franchiseMarketingAnchor('franchiseMarketingStories.'+i+'.'+part),'franchise-marketing-story-'+i+'-'+part)
 for(const key of ['text37','text38','text39','text40','text41'])assert.equal(effectiveFranchiseMarketingBody(doc.id,doc.body).copy[key],doc.body.copy[key])
 assert.equal(JSON.stringify(docs),snapshot)
 console.log('PASS five canonical marketing headings, legal isolated edits, unchanged fallback/legacy content, no phantom changes and five article card locations')
}

{
 const doc=docs.find(d=>d.id==='data-franchise'),page=pageEditors.find(p=>p.id==='franchise'),snapshot=JSON.stringify(docs),array=doc.schema.fields.franchiseSupportHighlights
 assert.equal(array.editor,'franchise-support');assert(array.item.fields.title.hidden&&array.item.fields.detail.hidden)
 for(const[index,item]of doc.body.franchiseSupportHighlights.entries()){
  const parts=franchiseSupportParts(item,index),[first,...rest]=item.detail.split('！');assert.equal(parts.heading,index===0?first+'！':item.title);assert.equal(parts.emphasis,index===0?'':first+'！');assert.equal(parts.description,rest.join('！'))
  for(const key of Object.keys(franchiseSupportFields)){
   const edited=structuredClone(doc.body);edited.franchiseSupportHighlights[index][key]='自訂！文字，不因標點改變位置';validate(edited,doc.schema);checkPageBody(page,doc.id,doc.body,edited,doc.schema)
   assert.equal(franchiseSupportParts(edited.franchiseSupportHighlights[index],index)[key],'自訂！文字，不因標點改變位置')
   const diff=pageChanges(franchise,[doc],{[doc.id]:doc.body},{[doc.id]:edited});assert.equal(diff.length,1);assert.equal(diff[0].path,'franchiseSupportHighlights.'+index+'.'+key)
   assert.equal(franchiseSupportAnchor(diff[0].path),'franchise-support-item-'+index+'-'+key)
   assert.equal(franchiseSupportParts({...item,[key]:''},index)[key],'')
   assert.equal(edited.franchiseSupportHighlights[index].title,item.title);assert.equal(edited.franchiseSupportHighlights[index].detail,item.detail)
  }
 }
 assert.equal(pageChanges(franchise,[doc],{[doc.id]:doc.body},{[doc.id]:effectiveFranchiseSupportBody(doc.id,doc.body)}).length,0)
 assert.deepEqual(franchiseSupportParts({title:'項目',detail:'沒有分隔符'},1),{heading:'項目',emphasis:'沒有分隔符！',description:''})
 assert.equal(JSON.stringify(docs),snapshot);console.log('PASS four support rows with three explicit fields, preserved original punctuation/color cases, exact anchors, valid isolated writes and no phantom defaults')
}

{
 const old={title:'加盟補助金',detail:'讓您起步沒壓力！原說明'},changed=updateFranchiseSupportPart(old,1,'heading','新！標題',old)
 assert.deepEqual(updateFranchiseSupportPart(changed,1,'heading',old.title,old),old)
 const stored={...old,heading:old.title},edited=updateFranchiseSupportPart(stored,1,'heading','新標題',stored)
 assert.deepEqual(updateFranchiseSupportPart(edited,1,'heading',old.title,stored),stored)
 console.log('PASS support edit/revert restores exact original presence, including already-stored fallback values')
}

{
 const doc=docs.find(d=>d.id===franchiseFaqDocument),page=pageEditors.find(p=>p.id==='franchise'),block=franchise.find(b=>b.id==='franchise:了解加盟資訊'),snapshot=JSON.stringify(docs)
 for(const[key,f]of Object.entries(franchiseFaqHeadingFields)){
  const field=block.fields.find(field=>field.path==='copy.'+key);assert.equal(field.label,f.label);assert.equal(pageFieldValue(previewBodies,field),doc.body.copy[key]??f.fallback)
  const edited={...doc.body,copy:{...doc.body.copy,[key]:'自訂共用標題'}};validate(edited,doc.schema);checkPageBody(page,doc.id,doc.body,edited,doc.schema)
  const diff=pageChanges(franchise,[doc],{[doc.id]:doc.body},{[doc.id]:edited});assert.equal(diff.length,1);assert.equal(diff[0].path,field.path);assert.equal(franchiseFaqAnchor(field.path),f.anchor);assert.equal(franchiseFaqHeading({[key]:''})[key],'')
 }
 assert.deepEqual(franchiseFaqParts('Clear Answers To'),['Clear ','Answers',' To']);assert.deepEqual(franchiseFaqParts('Your Main Questions',true),[' Your ','Main',' Questions'])
 assert.equal(pageChanges(franchise,[doc],{[doc.id]:doc.body},{[doc.id]:effectiveFranchiseFaqBody(doc.id,doc.body)}).length,0)
 assert.equal(franchiseFaqAnchor('franchiseFaqItems.2.question'),'franchise-faq-question-2');assert.equal(franchiseFaqAnchor('franchiseFaqItems.2.answer'),'franchise-faq-panel-2');assert.equal(franchiseFaqAnchor('franchiseFaqItems.4.answer'),'franchise-faq-title')
 assert.equal(franchiseFaqAnchor('copy.field53'),'franchise-faq-download-cover');assert.equal(JSON.stringify(docs),snapshot)
 console.log('PASS four FAQ headings, exact original text runs, legal isolated edits, explicit blanks, no phantom defaults, four visible/fifth hidden question anchors and original card link locations')
}

{
 const doc=docs.find(d=>d.id===franchiseNewsDocument),page=pageEditors.find(p=>p.id==='franchise'),block=franchise.find(b=>b.kind==='franchise-news'),snapshot=JSON.stringify(docs)
 for(const[key,f]of Object.entries(franchiseNewsHeadingFields)){
  const field=block.fields.find(field=>field.path==='copy.'+key);assert.equal(field.label,f.label);assert.equal(pageFieldValue(previewBodies,field),doc.body.copy[key]??f.fallback);assert.equal(field.schema.sharedSetting.location,f.location);assert.equal(field.schema.sharedSetting.scope,'僅最新加盟資訊區塊使用，文章內容與原連結獨立保留')
  const edited={...doc.body,copy:{...doc.body.copy,[key]:'自訂消息標題'}};validate(edited,doc.schema);checkPageBody(page,doc.id,doc.body,edited,doc.schema)
  const diff=pageChanges(franchise,[doc],{[doc.id]:doc.body},{[doc.id]:edited});assert.equal(diff.length,1);assert.equal(diff[0].path,field.path);assert.equal(franchiseNewsAnchor(field.path),f.anchor);assert.equal(franchiseNewsHeading({[key]:''})[key],'')
 }
 assert.deepEqual(franchiseNewsSecondParts('With SAKURA KITCHEN'),[' With ','SAKURA KITCHEN'])
 assert.equal(pageChanges(franchise,[doc],{[doc.id]:doc.body},{[doc.id]:effectiveFranchiseNewsBody(doc.id,doc.body)}).length,0)
 for(const key of ['text59','text60','text61'])assert.equal(effectiveFranchiseNewsBody(doc.id,doc.body).copy[key],doc.body.copy[key])
 for(const id of franchiseNewsIds)assert.equal(franchiseNewsAnchor('items',{value:{id}}),'franchise-news-article-'+id)
 assert.equal(franchiseNewsAnchor('items',{value:{id:'unrelated'}}),'franchise-news-title');assert.equal(franchiseNewsAnchor('copy.field62'),'franchise-news-more')
 assert.equal(JSON.stringify(docs),snapshot);console.log('PASS five canonical franchise news headings, legal isolated edits, original fallback/legacy values, precise article/action anchors and no phantom defaults')
}

{
 const d=docs.find(d=>d.id==='data-builders'),snapshot=JSON.stringify(d),rows=builderBrandCards(d.body),page=pageEditors.find(p=>p.id==='builders'),blocks=pageBlocks(page,[d]),field=blocks.flatMap(b=>b.fields).find(f=>f.path==='builderBrandCards');assert.equal(field.label,'品牌清單');assert.equal(rows.length,4);assert.equal(builderBrandCards(d.body),rows);assert.deepEqual(rows[0],{...d.body.builderProjectCards[0],id:'project-1'});assert.deepEqual(rows.slice(1).map(r=>r.type),['coming-soon','coming-soon','coming-soon']);assert.deepEqual(builderBrandCards({builderBrandCards:[]}),[]);
 assert.equal(pageChanges(blocks,[d],{[d.id]:d.body},{[d.id]:effectiveBuilderBrandsBody(d.id,d.body)}).length,0);
 const edited=structuredClone(rows);edited[2].image='/brand-preview.webp';const next=updateBuilderBrandCards(d.body,edited,d.body);validate(next,d.schema);checkPageBody(page,d.id,d.body,next,d.schema);const diff=pageChanges(blocks,[d],{[d.id]:d.body},{[d.id]:next});assert.equal(diff.length,1);assert.equal(diff[0].path,'builderBrandCards.2.image');assert.deepEqual(next.builderProjectCards,d.body.builderProjectCards);assert.deepEqual(updateBuilderBrandCards(next,rows,d.body),d.body);assert.equal(itemPublication({...d,publishedBody:d.body},'builderBrandCards',rows[0],0).label,'官網已刊登');assert.equal(builderBrandAnchor(rows[2]),'builders-brand-coming-2');assert.equal(JSON.stringify(d),snapshot);console.log('PASS four fallback brand cards, no phantom defaults, single-card edit, immutable legacy data, cancellation and published status')
}

{
 const d=docs.find(d=>d.id==='view-pages-builders-index'),page=pageEditors.find(p=>p.id==='builders'),blocks=pageBlocks(page,docs),fields=blocks.flatMap(b=>b.fields),snapshot=JSON.stringify(d);
 for(const[key,f]of Object.entries(builderBrandHeadingFields)){const field=fields.find(field=>field.path==='copy.'+key);assert.equal(field.label,f.label);assert.equal(field.schema.sharedSetting.location,f.location);assert.equal(pageFieldValue({[d.id]:d.body},field),d.body.copy[key]??f.fallback);const next={...d.body,copy:{...d.body.copy,[key]:'品牌共用標題預覽'}};validate(next,d.schema);checkPageBody(page,d.id,d.body,next,d.schema);const diff=pageChanges(blocks,[d],{[d.id]:d.body},{[d.id]:next});assert.equal(diff.length,1);assert.equal(diff[0].path,'copy.'+key);assert.equal(builderBrandHeadingAnchor('copy.'+key),f.anchor);assert.equal(builderBrandHeadings({[key]:''})[key],'')}
 assert.deepEqual(builderBrandTitleParts('Creating the Ideal Kitchen'),['Creating the ','Ideal Kitchen']);assert.deepEqual(builderBrandTitleParts('For Every Family',true),['For Every',' Family']);assert.equal(pageChanges(blocks,[d],{[d.id]:d.body},{[d.id]:effectiveBuilderBrandsBody(d.id,d.body)}).length,0);for(const key of['text8','text10'])assert.equal(effectiveBuilderBrandsBody(d.id,d.body).copy[key],d.body.copy[key]);assert.equal(builderBrandHeadingAnchor('copy.text15',{}),'builders-brand-coming-1-coming-first');assert.equal(builderBrandHeadingAnchor('copy.text16',{builderBrandCards:[]}), 'builders-team-title');assert.equal(JSON.stringify(d),snapshot);console.log('PASS five canonical builder brand heading/intro labels, isolated edits, exact original text parts, no phantom defaults and unchanged legacy fields')
}

for(const name of ['麵包屑編輯設定','型錄管理'])for(const prefix of ['builder-series:','builder-catalogues:']){const original={sitePage:'builder-series',block:prefix+name,section:'builders',q:'型錄',field:'copy.breadcrumbParent',list:'view-pages-builders-catalogues:catalogues',item:'developer-catalogue-2026'},snapshot=JSON.stringify(original),redirect=builderCatalogueRedirect(original);assert.equal(redirect.path,'/admin/content');assert.equal(redirect.query.sitePage,'builder-catalogues');assert.equal(redirect.query.block,'builder-catalogues:'+name);for(const key of ['section','q','field','list','item'])assert.equal(redirect.query[key],original[key]);assert.equal(JSON.stringify(original),snapshot)}
for(const query of [{sitePage:'builder-series',block:'builder-series:主視覺標題'},{sitePage:'builder-series',block:'builder-series:品牌系列'},{sitePage:'builder-catalogues',block:'builder-catalogues:型錄管理'},{sitePage:'builders',block:'builder-catalogues:型錄管理'}])assert.equal(builderCatalogueRedirect(query),undefined);assert(!pageBlocks(pageEditors.find(p=>p.id==='builder-series'),docs).some(b=>b.fields.some(f=>f.documentId==='view-pages-builders-catalogues')));console.log('PASS canonical builder catalogue ownership and narrow legacy shortcut redirects with field/item/query preservation');

const builderCommitment=builderSeriesBlocks.find(b=>b.id==='builder-series:品牌承諾導覽卡片');assert(builderCommitment.aliases.includes('builder-series:品牌承諾入口'));assert.deepEqual(builderCommitment.fields.filter(f=>!f.schema.advanced).map(f=>f.path),['copy.text15','copy.text16','copy.field13','copy.text17','copy.field12']);assert.deepEqual(builderCommitment.fields.filter(f=>!f.schema.advanced).map(f=>f.label),['卡片標題','卡片介紹文字','卡片圖片','按鈕文字','卡片連結']);console.log('PASS clear brand commitment navigation card name, original alias, explicit field labels and caption before destination');

const previewField=builderCatalogueCards.fields.find(f=>f.path==='copy.previewButtonText'),downloadField=builderCatalogueCards.fields.find(f=>f.path==='copy.text3');assert.equal(previewField.label,'預覽按鈕文字');assert.equal(downloadField.label,'下載按鈕文字');assert(builderCatalogueCards.fields.indexOf(previewField)<builderCatalogueCards.fields.indexOf(downloadField));assert.equal(pageFieldValue({[builderCatalogueDoc.id]:builderCatalogueDoc.body},previewField),'');assert.equal(previewField.schema.placeholder,builderCataloguePreviewPlaceholder(builderCatalogueDoc.body));const catalogueSnapshot=JSON.stringify(builderCatalogueDoc.body),previewEdit=structuredClone(builderCatalogueDoc.body);previewEdit.copy.previewButtonText='線上閱讀';validate(previewEdit,builderCatalogueDoc.schema);checkPageBody(builderCataloguePage,builderCatalogueDoc.id,builderCatalogueDoc.body,previewEdit,builderCatalogueDoc.schema);const previewChanges=pageChanges([builderCatalogueCards],[builderCatalogueDoc],{[builderCatalogueDoc.id]:builderCatalogueDoc.body},{[builderCatalogueDoc.id]:previewEdit});assert.equal(previewChanges.length,1);assert.equal(previewChanges[0].path,'copy.previewButtonText');assert.equal(pageChanges([builderCatalogueCards],[builderCatalogueDoc],{[builderCatalogueDoc.id]:builderCatalogueDoc.body},{[builderCatalogueDoc.id]:{...builderCatalogueDoc.body,copy:{...builderCatalogueDoc.body.copy,previewButtonText:''}}}).length,0);for(const actionLabel of ['預覽','原來的自訂文字','']){const row={actionLabel,pdfUrl:'/original.pdf'};assert.equal(builderCataloguePreviewText({},row),actionLabel);assert.equal(builderCataloguePreviewText({previewButtonText:''},row),actionLabel);assert.equal(builderCataloguePreviewText({previewButtonText:'線上閱讀'},row),'線上閱讀')}assert.equal(builderCataloguePreviewPlaceholder({catalogues:[{actionLabel:'A'},{actionLabel:'B'}]}),'留空沿用各張型錄的原文字');assert.equal(JSON.stringify(builderCatalogueDoc.body),catalogueSnapshot);assert.deepEqual(previewEdit.catalogues,builderCatalogueDoc.body.catalogues);assert.equal(previewEdit.copy.text3,builderCatalogueDoc.body.copy.text3);console.log('PASS independent shared preview/download controls, isolated optional preview edit, no phantom blank default, legacy/mixed captions and immutable PDF/cover/download data');

{
 const bodies=Object.fromEntries(docs.map(d=>[d.id,d.body])),original=JSON.stringify(bodies)
 const knowledge=workbenchBlocks('knowledge',pageBlocks(pageEditors.find(p=>p.id==='knowledge'),docs)).find(b=>b.id==='knowledge:文章管理')
 const steps={...knowledge,kind:'steps',fields:knowledge.fields.filter(f=>f.formGroup==='系統櫃挑選步驟')}
 const values=bodies['data-kitchenSystemCabinet'].systemCabinetSelectionSteps
 for(let i=0;i<values.length;i++)assert.deepEqual(pagePositionContent(steps,bodies,{},undefined,'systemCabinetSelectionSteps.'+i+'.title').items.map(item=>item.title),[values[i].title])
 assert(pagePositionContent(steps,bodies,{},undefined,'copy.text9').bodyText.some(field=>field.path==='copy.text9'),'Focusing the real section introduction must still display its original text')
 assert.deepEqual(pagePositionContent(steps,bodies,{}, {documentId:'knowledge-articles',caption:'父層文章卡片',value:{}},'copy.text9').items.map(item=>item.title),values.slice(0,3).map(item=>item.title),'System content must not be replaced by its parent article card')
 assert.equal(pagePositionContent(steps,bodies,{},undefined,'systemCabinetSelectionSteps.5.title').bodyText.length,0,'Focused steps must not repeat shared sentence fragments below the actual content')
 assert.deepEqual(pagePositionContent(steps,bodies).items.map(item=>item.title),values.slice(0,3).map(item=>item.title),'The default step preview must show steps rather than unrelated link arrays')
 const sixth=knowledgeItemContent(values[5],bodies),changed=structuredClone(bodies)
 changed['view-pages-knowledge-design-systemcabinet'].designStyleLinks[0].label='修改風格'
 assert(knowledgeItemContent(values[5],changed).bullets[0].includes('修改風格'))
 assert(!sixth.bullets[0].includes('修改風格'))
 assert.match(fieldLocationTarget('data-kitchenSystemCabinet','systemCabinetSelectionSteps.5.bullets.0',bodies).note,/舊版/)
 const cases={...knowledge,fields:knowledge.fields.filter(f=>f.formGroup==='系統櫃推薦案例')},caseRows=bodies['data-kitchenSystemCabinet'].systemCabinetCaseStudies
 const last=caseRows.length-1,card=pagePositionContent(cases,bodies,{},undefined,'systemCabinetCaseStudies.'+last+'.introduction').items
 assert.equal(card.length,1);assert.equal(card[0].value,caseRows[last])
 assert.deepEqual(knowledgeItemContent(card[0].value,bodies),{paragraphs:[caseRows[last].introduction],bullets:caseRows[last].highlights,conclusion:caseRows[last].conclusion})
 const article=bodies['knowledge-articles'].items.find(v=>v.slug!=='systemcabinet'),selection={documentId:'knowledge-articles',index:1,value:article}
 assert.equal(knowledgeArticleFocus(selection,'items.1.detail.sections.2.paragraphs.0').href,'/knowledge/design/'+article.slug+'#cms-article-section-3')
 assert.equal(knowledgeArticleFocus(selection,'items.1.detail.links.0.label').href,'/knowledge/design/'+article.slug+'#knowledge-closing-links')
 assert.equal(knowledgeArticleFocus(selection,'items.0.detail.sections.0'),undefined)
 assert.equal(knowledgeArticleFocus({...selection,value:{...article,slug:'systemcabinet'}},'items.1.detail.sections.0'),undefined)
 assert.equal(knowledgeArticleFocus(selection,'items.1.summary.title'),undefined)
 assert.equal(JSON.stringify(bodies),original)
 const ordinary=structuredClone(steps);ordinary.id='service:服務流程'
 assert(pagePositionContent(ordinary,bodies,{},undefined,'systemCabinetSelectionSteps.5.title').items.length>1,'Other pages keep their existing array overview')
 console.log('PASS knowledge focused later rows, current sixth-step sources, recommended case body, exact ordinary article anchors and unchanged content/other page previews')
}

{
 const page=pageEditors.find(p=>p.id==='news'),doc=docs.find(d=>d.id===newsCategoryDocument),blocks=workbenchBlocks('news',pageBlocks(page,docs)),shared=blocks.find(b=>b.id==='news:頁面共用設定'),field=shared.fields.find(f=>f.path==='newsOverviewEntry')
 const original=JSON.stringify(doc.body),before={[doc.id]:doc.body},defaults={label:'優惠消息',to:'/news'}
 assert(field,'Shared overview entry must exist in the news page settings')
 assert.deepEqual(pageFieldValue(before,field),defaults)
 assert.deepEqual(newsOverviewEntry(doc.body),defaults)
 assert.equal(hasPageChanges(blocks,before,before),false)
 const effective=effectiveNewsOverviewBody(doc.id,doc.body)
 assert.deepEqual(pageChanges(blocks,[doc],before,{[doc.id]:effective}),[],'Visible defaults cannot create phantom changes')
 const edited=structuredClone(doc.body);edited.newsOverviewEntry={label:'返回消息總覽',to:'/news?from=article#news-list-title'}
 validate(edited,doc.schema);checkPageBody(page,doc.id,doc.body,edited,doc.schema)
 const changes=pageChanges(blocks,[doc],before,{[doc.id]:edited})
 assert.deepEqual(changes.map(c=>[c.path,c.before,c.after]),[['newsOverviewEntry.label','優惠消息','返回消息總覽'],['newsOverviewEntry.to','/news','/news?from=article#news-list-title']])
 for(const change of changes){assert.equal(change.impacts.length,3);assert(change.impacts.every(t=>t.href.endsWith('#article-header-categories')))}
 assert.deepEqual(edited.newsCategories,doc.body.newsCategories);assert.deepEqual(edited.copy,doc.body.copy)
 assert.equal(newsOverviewEntry({newsOverviewEntry:{label:'',to:''}}).label,'');assert.equal(newsOverviewEntry({newsOverviewEntry:{label:'',to:''}}).to,'/news')
 for(const category of ['activities','latest','video']){
  const block=pageBlocks(pageEditors.find(p=>p.id==='news-'+category),docs).find(b=>b.name==='頁面共用設定')
  assert(block);assert.deepEqual(block.fields,[],'Category settings must link to the common owner without duplicate fields')
  const scene=newsBreadcrumbPosition(block,{...before,[doc.id]:edited,...previewBodies,[doc.id]:edited})
  assert.equal(scene.categories[0].value,'返回消息總覽');assert.equal(scene.categories[1].value,previewBodies['view-pages-news-'+category+'-slug-'].copy.text5)
  const local=docs.find(d=>d.id==='view-pages-news-'+category+'-slug-')
  assert.throws(()=>checkPageBody(pageEditors.find(p=>p.id==='news-'+category),local.id,local.body,{...local.body,copy:{...local.body.copy,text3:'不可從子頁修改'}},local.schema),/固定資料|頁面以外/)
 }
 assert.equal(JSON.stringify(doc.body),original)
 console.log('PASS common overview entry: defaults without phantom changes, one canonical owner, exact review values, legal scoped updates, three article-header targets and unchanged category/content data')
}

{
 const doc=docs.find(d=>d.id===systemCabinetDocument),page=pageEditors.find(p=>p.id==='knowledge'),blocks=workbenchBlocks('knowledge',pageBlocks(page,docs)),body=structuredClone(doc.body),snapshot=JSON.stringify(body),sections=systemCabinetSections(body)
 assert.equal(sections.length,5);assert.deepEqual(sections.map(s=>s.id),['system-cabinet-importance','system-cabinet-materials','system-cabinet-steps','system-cabinet-cases','system-cabinet-closing'])
 assert.deepEqual(withSystemCabinetSections(body,sections,body),body);assert.equal(Object.hasOwn(body,'articleSections'),false)
 const next=withSystemCabinetSections(body,[sections[1],sections[0],...sections.slice(2)],body)
 validate(next,doc.schema);checkPageBody(page,doc.id,body,next,doc.schema)
 const changes=pageChanges(blocks,[doc],{[doc.id]:body},{[doc.id]:next});assert.equal(changes.length,1);assert.equal(changes[0].kind,'order');assert.match(changes[0].before,/材質重點 → 板材比較表/)
 assert.deepEqual(changeImpacts(changes).map(i=>i.href),['/knowledge/design/systemcabinet#system-cabinet-title'])
 assert.deepEqual(withSystemCabinetSections(next,sections,body),body)
 const custom={id:'new-paragraph',kind:'content',content:{heading:'新增測試段落',paragraphs:['保留原段落'],image:{src:'/section-1/kitchen-guide/system-cabinet.jpg',alt:'測試圖片'},points:[{title:'重點',paragraphs:['重點文字'],url:'/knowledge'}]}}
 const added=withSystemCabinetSections(body,[sections[0],custom,...sections.slice(1)],body);validate(added,doc.schema);assert.equal(systemCabinetSectionTitle(custom),custom.content.heading)
 assert.equal(systemCabinetSections(added)[1].content.points[0].url,'/knowledge');assert.deepEqual(withSystemCabinetSections(added,sections,body),body)
 validate({...body,articleSections:[]},doc.schema);assert.equal(systemCabinetSections({articleSections:[]}).length,0)
 assert.throws(()=>validate({...body,articleSections:[sections[0],sections[0]]},doc.schema),/識別碼重複/)
 assert.throws(()=>validate({...body,articleSections:[{...sections[0],id:'wrong-source'}]},doc.schema),/原有段落/)
 assert.throws(()=>validate({...body,articleSections:[{id:'new',kind:'content'}]},doc.schema),/需要識別碼與內容/)
 assert.throws(()=>validate({...body,articleSections:[{...custom,content:{paragraphs:['x'.repeat(30001)]}}]},doc.schema),/最多 30000 字/)
 assert.equal(JSON.stringify(body),snapshot);assert.deepEqual(next.copy,body.copy);assert.deepEqual(next.designStyleLinks,body.designStyleLinks)
 console.log('PASS system-cabinet sections: unchanged legacy references, true order impact, empty/add/remove, exact unset restoration, complete content validation and no copied source data')
}

{
 const source=await readFile(new URL('../components/admin/AdminSystemCabinetSections.vue',import.meta.url),'utf8'),body=structuredClone(docs.find(d=>d.id===systemCabinetDocument).body),snapshot=JSON.stringify(body)
 const props=reactive({body,schema:{},bodies:{},groups:[{key:'系統櫃材質重點',fields:[{documentId:systemCabinetDocument,path:'copy.text3'},{documentId:'data-kitchenSystemCabinet',path:'systemCabinetImportance'}]},{key:'系統櫃板材比較',fields:[{documentId:systemCabinetDocument,path:'copy.text4'}]}],openGroup:undefined}),state=ref({}),issues=ref([]),events=[]
 const context={ref,computed,watch,nextTick,systemCabinetDocument,systemCabinetSectionsPath,systemCabinetSections,systemCabinetSectionDefinition,useId:()=> 'system-content-test',inject:name=>name==='cms-field-errors'?issues:state,defineProps:()=>props,defineEmits:()=>((event,value)=>events.push({event,value})),defineExpose:()=>{}}
 const scope=effectScope()
 try{
  const script=source.match(/<script setup[^>]*>([\s\S]*?)<\/script>/)[1].replace(/^import .*$/gm,'')+'\nthis.ui={expanded,open,openPath,rows,error,hasContentError};'
  scope.run(()=>runInNewContext(ts.transpileModule(script,{compilerOptions:{target:ts.ScriptTarget.ES2022}}).outputText,context))
  const ui=context.ui,key=systemCabinetDocument+':'+systemCabinetSectionsPath
  assert.equal(ui.expanded.value,false);assert.equal(events.length,0);assert.equal(state.value[key],undefined,'Normal article editing cannot preselect a section')
  ui.open();await nextTick();assert.equal(ui.expanded.value,true);assert.equal(state.value[key],undefined,'The article-content shortcut opens the list without jumping into its first paragraph')
  ui.open('系統櫃材質重點');await nextTick();assert.equal(state.value[key],'system-cabinet-importance');assert(events.some(e=>e.event==='section-focus'&&e.value.path==='copy.text3'))
  ui.expanded.value=false;ui.open();await nextTick();assert.equal(state.value[key],'system-cabinet-importance','Reopening keeps the selected paragraph')
  ui.openPath('articleSections.1.content.heading');await nextTick();assert.equal(ui.expanded.value,true);assert.equal(state.value[key],'system-cabinet-materials')
  ui.expanded.value=false;ui.openPath('articleSections.99.content.heading');assert.equal(ui.expanded.value,false)
  issues.value=[{documentId:'knowledge-articles',path:'items.0.summary.title',message:'其他欄位'}];await nextTick();assert.equal(ui.expanded.value,false,'Unrelated article errors do not open content')
  issues.value=[{documentId:'data-kitchenSystemCabinet',path:'systemCabinetImportance.0.title',message:'段落錯誤'}];await nextTick();assert.equal(ui.expanded.value,true,'Legacy source field errors reveal the content disclosure')
  issues.value=[];await nextTick();ui.expanded.value=false
  issues.value=[{documentId:systemCabinetDocument,path:'articleSections.0.content.heading',message:'完整內文錯誤'}];await nextTick();assert.equal(ui.expanded.value,true);assert.equal(ui.error.value,'完整內文錯誤')
  issues.value=[];await nextTick();ui.expanded.value=false;props.openGroup='系統櫃板材比較';await nextTick();assert.equal(ui.expanded.value,true);assert.equal(state.value[key],'system-cabinet-materials')
  assert.equal(events.filter(e=>e.event==='update:modelValue'||e.event==='update:field').length,0,'Opening, closing, navigation and validation cannot write content')
  assert.equal(JSON.stringify(props.body),snapshot)
 }finally{scope.stop()}
 assert(source.includes('<summary>文章內文 '));assert(source.includes('<AdminItems hide-heading'))
 console.log('PASS actual system content disclosure: default closed, list-first shortcut, explicit/legacy paragraph navigation, preserved selection, scoped visible errors and zero content writes')
}

{
 const scope='news-articles:items',original={sitePage:'news-activities',section:'news',block:'news-activities:優惠活動列表',list:scope,item:'example-activity',field:'items.2.summary.title',q:'升級',legacy:'news-articles'},snapshot=JSON.stringify(original)
 for(const block of ['news-activities:優惠活動列表','news-activities:活動管理','news-activities:消息列表']){
  const link=activityArticleRedirect({...original,block});assert.equal(link.path,'/admin/content');assert.equal(link.query.block,'news-activities:文章管理');for(const key of ['sitePage','section','list','item','field','q'])assert.equal(link.query[key],original[key]);assert.equal(link.query.legacy,undefined)
 }
 const create=activityArticleRedirect({sitePage:'news-activities',block:'news-activities:優惠活動列表',create:scope});assert.equal(create.query.create,scope)
 const fieldOnly=activityArticleRedirect({sitePage:'news-activities',block:'news-activities:優惠活動列表',field:'items.1.summary.title'});assert.equal(fieldOnly.query.field,'items.1.summary.title');assert.equal(fieldOnly.query.block,'news-activities:文章管理')
 for(const query of [{sitePage:'news-activities',block:'news-activities:優惠活動列表'},{sitePage:'news-activities',block:'news-activities:文章管理',list:scope,item:'id'},{sitePage:'news-latest',block:'news-activities:優惠活動列表',list:scope},{sitePage:'news-video',list:scope},{sitePage:'news-activities',block:'news-activities:頁面共用設定',list:scope}])assert.equal(activityArticleRedirect(query),undefined)
 const bodies=Object.fromEntries(docs.map(d=>[d.id,d.body])),originalBodies=JSON.stringify(bodies),expected=publicContent('data-news',bodies['news-articles']).newsArticles.filter(a=>a.category==='activities').slice(0,3)
 const scene=pagePositionContent(activities,bodies);assert.deepEqual(scene.items.map(i=>i.title),expected.map(a=>a.title));assert.deepEqual(scene.items.map(i=>i.image),expected.map(a=>a.cover));assert(scene.items.every(i=>i.value.category==='activities'))
 assert.equal(JSON.stringify(bodies),originalBodies);assert.equal(JSON.stringify(original),snapshot)
 console.log('PASS activity article management: single owner, exact sidebar order, filtered list preview, preserved legacy item/create/search links, no redirect loops or other-category changes')
}

for(const plan of [
 {id:'news-latest',manager:'文章管理',list:'最新消息列表',category:'latest',old:['最新消息列表','消息文章管理','消息管理','消息列表','文章報名圖片提示']},
 {id:'news-video',manager:'影音管理',list:'媒體影音列表',category:'video',old:['媒體影音列表','消息列表','文章管理']},
]){
 const page=pageEditors.find(p=>p.id===plan.id),blocks=workbenchBlocks(page.id,pageBlocks(page,docs)),list=blocks.find(b=>b.name===plan.list),manager=blocks.find(b=>b.name===plan.manager),source=docs.find(d=>d.id==='news-articles'),snapshot=JSON.stringify(source.body),bodies=Object.fromEntries(docs.map(d=>[d.id,d.body]));
 assert.equal(manager.id,page.id+':'+plan.manager);
 assert.deepEqual(blocks.filter(b=>!b.secondary).map(b=>b.name),['主視覺標題','麵包屑編輯設定',plan.list,plan.manager,'頁面共用設定']);assert.equal(manager.kind,'cards');assert.equal(manager.fields.filter(f=>f.documentId==='news-articles'&&f.path==='items').length,1);
 assert(!list.fields.some(f=>f.documentId==='news-articles'));
 const expected=publicContent('data-news',source.body).newsArticles.filter(a=>a.category===plan.category).slice(0,3),scene=pagePositionContent(list,bodies);
 assert.deepEqual(scene.items.map(i=>i.title),expected.map(a=>a.title));assert.deepEqual(scene.items.map(i=>i.image),expected.map(a=>a.cover));assert(scene.items.every(i=>i.value.category===plan.category));
 assert.equal(blockThumbnail(list,bodies),expected[0].cover);
 const scope='news-articles:items',query={sitePage:page.id,section:'news',list:scope,item:'franchise-seminar-2026',field:'items.0.detail.sections.0',q:'招商',legacy:'news-articles'},old=plan.old;
 for(const name of old){const link=newsArticleRedirect({...query,block:page.id+':'+name});assert.equal(link.query.block,manager.id);assert.equal(link.query.legacy,undefined);for(const key of ['sitePage','section','list','item','field','q'])assert.equal(link.query[key],query[key]);assert.equal(newsArticleRedirect(link.query),undefined)}
 const create=newsArticleRedirect({sitePage:page.id,block:list.id,create:scope});assert.equal(create.query.block,manager.id);assert.equal(create.query.create,scope);
 assert.equal(newsArticleRedirect({sitePage:page.id,field:'items.2.summary.title'}).query.block,manager.id);
 for(const q of [{sitePage:page.id,block:list.id},{sitePage:page.id,block:manager.id,list:scope},{sitePage:page.id,block:page.id+':頁面共用設定',list:scope},{sitePage:'news-video',block:'news-video:頁面共用設定',list:scope},{sitePage:'toString',list:scope},{sitePage:'__proto__',list:scope}])assert.equal(newsArticleRedirect(q),undefined);
 assert.equal(pageTaskLink([{id:page.id,blocks}],page.id,scope,true).query.block,manager.id);
 const edited=structuredClone(source.body),article=edited.items.find(a=>a.summary.category===plan.category);article.summary.title+=' 測試';checkPageBody(page,source.id,source.body,edited,source.schema);
 const forbidden=structuredClone(source.body);forbidden.items.find(a=>a.summary.category==='activities').summary.title+=' 測試';assert.throws(()=>checkPageBody(page,source.id,source.body,forbidden,source.schema),/其他分類/);
 const diff=pageChanges(blocks,docs,bodies,{...bodies,[source.id]:edited});assert(diff.length>0);assert(diff.every(c=>c.blockId===manager.id));
 assert.equal(JSON.stringify(source.body),snapshot);
 console.log('PASS '+plan.id+' manager: single owner, sidebar order, original category data, list preview, scoped writes, redirects, preserved query parameters and canonical create links');
}

{
 const page=id=>pageEditors.find(p=>p.id===id)
 const blocks=id=>workbenchBlocks(id,pageBlocks(page(id),docs))
 assert.deepEqual(pageEditors.filter(p=>p.section==='products').map(p=>p.id),['products-shared','products-sakura','products-svago','products-teka','product-catalogue'])
 assert.deepEqual(pageEditors.filter(p=>p.section==='brand').map(p=>p.id),['advantage','pavilions','about'])
 assert.deepEqual(page('product-catalogue').unpublishIds,['view-pages-catalogues-catalog'])
 assert.deepEqual(page('pavilions').unpublishIds,['view-pages-about-exhibition'])
 const aboutBlocks=blocks('about').filter(b=>!b.secondary)
 assert.deepEqual(aboutBlocks.map(b=>b.displayName||b.name),['主視覺設定','麵包屑編輯設定','品牌歷程','品牌承諾','專屬品牌識別'])
 const [aboutHero,aboutTrail,historyBlock,valuesBlock,identityBlock]=aboutBlocks
 const valuesCard=valuesBlock.fields.find(f=>f.path==='brandValues').schema.item.fields
 assert.deepEqual(Object.keys(valuesCard).filter(k=>k!=='id'),['title','eyebrow','description','image'])
 assert.deepEqual([valuesCard.title.label,valuesCard.eyebrow.label,valuesCard.description.label,valuesCard.image.label],['卡片中文標題','卡片英文標題','卡片介紹文字','卡片圖片'])
 assert.equal(valuesCard.title.singleLine,false,'品牌承諾的中文標題需保留原本的換行')
 assert.equal(valuesCard.image.format,'media')
 assert.equal(aboutHero.heroEditing.path,'images.asset_44761f00')
 assert.equal(aboutHero.href,'/about/introduce#about-us-page-title')
 assert.equal(aboutTrail.href,'/about/introduce#about-breadcrumb')
 assert.deepEqual(aboutTrail.fields.map(f=>f.path),['copy.breadcrumbHome','copy.breadcrumbList'])
 assert.deepEqual(aboutBreadcrumb({breadcrumbHome:'  '}),{breadcrumbHome:'首頁',breadcrumbList:'關於我們'})
 assert.equal(historyBlock.sharedSettingsTitle,'本區塊共用設定')
 assert.equal(historyBlock.href,'/about/introduce#about-services-title')
 assert.equal(identityBlock.href,'/about/introduce#about-identity-title')
 assert.equal(identityBlock.sharedSettingsTitle,'本區塊共用設定')
 const identityCard=identityBlock.fields.find(f=>f.path==='brandIdentities').schema.item.fields
 assert.deepEqual([identityCard.title.label,identityCard.image.label],['卡片標題','卡片圖片'])
 assert.equal(identityCard.image.format,'media')
 const identitySettings=identityBlock.fields.filter(f=>f.schema.sharedSetting)
 assert.deepEqual(identitySettings.map(f=>f.path),['copy.identityLabel','copy.identityLead','copy.identityChinese','copy.identityEnglishFirst','copy.identityEnglishSecond','copy.text9'])
 assert.deepEqual(identitySettings.map(f=>f.label),['區塊英文標籤','主標題前置英文','區塊中文主標題','區塊英文主標題（第一段）','區塊英文主標題（第二段）','介紹文字'])
 const aboutDoc=docs.find(d=>d.id==='view-pages-about-introduce')
 assert.deepEqual(identitySettings.map(f=>pageFieldValue({[aboutDoc.id]:aboutDoc.body},f)),['DISTINCTIVE BRAND IDENTITY','Explore Our','專屬品牌識別','Signature Details','That Reflect Our Identity',aboutDoc.body.copy.text9])
 for(const {documentId,path} of identitySettings)assert.deepEqual(changeImpacts([{documentId,path}]).map(i=>i.href),[identityBlock.href])
 const history=blocks('about').find(b=>b.name==='品牌歷程').fields.find(f=>f.path==='brandHistory').schema.item.fields
 assert.deepEqual([history.year.label,history.templateQuestion.label,history.summary.label,history.description.label,history.image.label,history.icon.label],
  ['年份','卡片標題','卡片圖片替代文字','卡片介紹文字','卡片圖片','圖示圖片'])
 assert.equal(history.image.format,'media')
 const advantageBlocks=blocks('advantage').filter(b=>!b.secondary)
 assert.deepEqual(advantageBlocks.map(b=>b.name),['主視覺設定','家庭情境','品牌優勢','廚具通路','品牌優勢問答'])
 const [hero,family,benefits,stores,faq]=advantageBlocks
 const familyCard=family.fields.find(f=>f.path==='brandFamilies').schema.item.fields
 assert.deepEqual(Object.keys(familyCard).filter(k=>k!=='id'),['title','englishTitle','image'])
 assert.deepEqual([familyCard.title.label,familyCard.englishTitle.label,familyCard.image.label],['卡片中文標題','卡片英文標題','卡片圖片'])
 assert.equal(familyCard.image.format,'media')
 assert.equal(family.fields.find(f=>f.path==='copy.text3').label,'介紹文字')
 assert.deepEqual(benefits.fields.filter(f=>f.schema.sharedSetting).map(f=>f.label),['區塊中文主標題','區塊英文主標題（第一段）','區塊英文主標題（第二段）','介紹文字'])
 const card=benefits.fields.find(f=>f.path==='brandBenefits').schema.item.fields
 assert.equal(card.title.label,'卡片中文標題')
 assert.equal(card.englishTitle.label,'卡片英文標題')
 assert.equal(card.image.label,'卡片圖片')
 assert.equal(faq.sharedSettingsTitle,'本區塊共用設定')
 assert.deepEqual(faq.fields.filter(f=>f.schema.sharedSetting).map(f=>f.label),['區塊英文標籤','主標題前置英文','區塊中文主標題（第一段）','區塊英文主標題（第一段）','區塊中文主標題（第二段）','區塊英文主標題（第二段）'])
 assert.equal(faq.href,'/about/advantage#brand-advantage-faq-title')
 const pavilionBlocks=blocks('pavilions').filter(b=>!b.secondary)
 assert.deepEqual(pavilionBlocks.map(b=>b.name),['主視覺設定','品牌館影片','品牌館空間介紹','品牌館地址與時間','參觀注意事項'])
 assert.deepEqual(historyBlock.fields.filter(f=>f.schema.sharedSetting).map(f=>f.label),faq.fields.filter(f=>f.schema.sharedSetting).map(f=>f.label))
 const [pavilionHero,pavilionVideo,,gallery]=pavilionBlocks
 assert.equal(gallery.href,'/about/exhibition#pavilion-gallery-title')
 const gallerySettings=gallery.fields.filter(f=>f.schema.sharedSetting)
 assert.deepEqual(gallerySettings.map(f=>f.path),['copy.galleryLabel','copy.galleryLead','copy.galleryChinese','copy.galleryEnglishFirst','copy.galleryEnglishSecond','copy.text12','copy.text13','copy.bookingDestination'])
 assert.deepEqual(gallerySettings.slice(0,5).map(f=>f.label),['區塊英文標籤','主標題前置英文','區塊中文主標題','區塊英文主標題（第一段）','區塊英文主標題（第二段）'])
 assert(gallerySettings.slice(0,5).every(f=>f.schema.sharedSetting.location.includes('切換按鈕上方')))
 assert.deepEqual(pavilionHero.fields.map(f=>f.path),['copy.heroEyebrow','copy.heroFirst','copy.heroSecond','copy.heroImage','copy.heroImageAlt'])
 assert.equal(pavilionHero.href,'/about/exhibition#pavilion-hero-copy')
 assert.deepEqual(pavilionVideo.fields.map(f=>f.path),['pavilionVideoId'])
 const legacyVisuals=structuredClone(docs.find(d=>d.id==='site-visuals'))
 delete legacyVisuals.schema.fields.pavilionVideoId
 delete legacyVisuals.body.pavilionVideoId
 const legacySchema=editorSchema({id:legacyVisuals.id,schemaJson:JSON.stringify(legacyVisuals.schema)})
 const legacyVideo=pageBlocks(page('pavilions'),[{...legacyVisuals,schema:legacySchema}]).flatMap(b=>b.fields).find(f=>f.path==='pavilionVideoId')
 assert.equal(legacyVideo.schema.format,'youtube')
 assert.equal(pageFieldValue({'site-visuals':legacyVisuals.body},legacyVideo),'ovXezqQdFYo')
 const customVideo={...legacyVisuals.body,pavilionVideoId:'abcdefghijk'}
 assert.equal(pageFieldValue({'site-visuals':customVideo},legacyVideo),'abcdefghijk')
 checkPageBody(page('pavilions'),legacyVisuals.id,legacyVisuals.body,customVideo,legacySchema)
 assert(!Object.hasOwn(legacyVisuals.body,'pavilionVideoId'))
 for(const [id,sections,targets] of [
  ['view-pages-about-advantage',advantageBlocks,[hero,benefits,stores,faq]],
  ['view-pages-about-exhibition',pavilionBlocks,[pavilionHero,{...gallery,fields:gallerySettings.slice(0,5)}]],
  ['view-pages-about-introduce',aboutBlocks,[aboutHero,historyBlock,identityBlock]],
 ]){
  const doc=docs.find(d=>d.id===id)
  const original={[id]:doc.body}
  for(const block of targets){
   for(const field of block.fields.filter(f=>f.documentId===id)){
    const initial=pageFieldValue(original,field)
    assert(initial,field.path)
    const edited=value=>({[id]:{...doc.body,copy:{...doc.body.copy,[field.path.slice(5)]:value}}})
    const changed=edited(field.schema.format==='media'?'/section-5/brand-advantage/banner-test.jpg':'內容驗收')
    validate(changed[id],doc.schema)
    assert.deepEqual(pageChanges(sections,[doc],original,changed).map(change=>[change.blockId,change.path,change.before]),[[block.id,field.path,initial]])
    assert.deepEqual(pageChanges(sections,[doc],original,edited(initial)),[])
   }
  }
 }
 assert.equal(benefits.href,'/about/advantage#brand-benefits-title')
 assert.equal(card.number.label,'卡片編號')
 console.log('PASS product and brand workbenches, preview positions, labels and shared publication scopes')
}
