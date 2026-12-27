<script setup lang="ts">
import {headerSeriesFields,headerSeriesEditorTarget,usesSeriesSettings} from '~/shared/cms/header-submenus.mjs'
import {sectionHeadingLabel} from '~/shared/cms/heading-labels.mjs'
import {builderCommonTarget,builderCommonGroups} from '~/shared/cms/builder-common.mjs'
import {updateBuilderBrandCards,isBuilderBrandHeading,builderBrandHeadingAnchor} from '~/shared/cms/builder-brands.mjs'
import {franchiseNewsAnchor,isFranchiseNewsHeading} from '~/shared/cms/franchise-news-headings.mjs'
import {franchiseFaqAnchor,isFranchiseFaqHeading} from '~/shared/cms/franchise-faq.mjs'
import {franchiseSupportAnchor} from '~/shared/cms/franchise-support.mjs'
import {franchiseMarketingAnchor,isFranchiseMarketingHeading} from '~/shared/cms/franchise-marketing.mjs'
import {franchiseInvitationAnchor} from '~/shared/cms/franchise-invitation.mjs'
import {franchiseAdvantageAnchor,isFranchiseAdvantageHeading} from '~/shared/cms/franchise-advantages.mjs'
import {franchisePartnerAnchor,isFranchisePartnerHeading} from '~/shared/cms/franchise-partners.mjs'
import {valueAt,withValue,pageFieldValue,pageEditorLink,storeCasesPageId,desktopCatalogueFields,usesDesktopCatalogue,inspirationSharedGroups} from '~/shared/cms/page-editors.mjs'
import {firstImage} from '~/shared/cms/workflow.mjs'
import {fieldLocationTarget} from '~/shared/cms/field-locations.mjs'
import {auxiliarySettingsTitle,auxiliarySettingsHelp} from '~/shared/cms/auxiliary-labels.mjs'
import {imageReadingHelp,resourceGuide} from '~/shared/cms/presentation.mjs'
import {withdrawalLabel,reviewingRepost,pageChanges,changeImpacts,blockImpacts,pageMedia,hasPageChanges,itemPublication} from '~/shared/cms/changes.mjs'
import {franchiseHeroGroups,workbenchBlocks,pagePositionContent,itemWebsitePath,itemKey,recentArticleIndexes,updateFranchiseMarqueeImage,franchiseSupportImage,updateFranchiseFaqDestination,newsHeroPosition} from '~/shared/cms/workbench.mjs'
import {franchiseDownloadActions,franchiseDownloadSettings,franchiseMarqueeDocument,franchiseMarqueeRows,storeCaseSharedSections,storeCaseSharedPosition} from '~/shared/cms/positions.mjs'
import {FRANCHISE_FAQ_DISPLAY_LIMIT} from '~/data/franchise'
import {knowledgeArticleFocus,knowledgeArticlePath,knowledgeArticleSections,knowledgeSharedSections,isSystemCabinetDocument,legacyKnowledgeSection} from '~/shared/cms/knowledge-editor.mjs'
import {seriesEditorSections,seriesEditorSection,sectionForSeriesField} from '~/shared/cms/series-editor.mjs'
import {HOME_STORES_ID,homeStoreListSchema,storeRegionCities} from '~/shared/cms/store-location.mjs'
import {homeStoreEnglishFirstTitle,withHomeStoreEnglishFirstTitle} from '~/shared/cms/home-headings.mjs'
import {builderHomeOneDocument,builderHomeOneImage,builderHomeOneImages} from '~/shared/cms/builder-home-one.mjs'
import {storeCaseContentPosition} from '~/shared/cms/store-case-content.mjs'
import {caseManagementReturn} from '~/shared/cms/case-management.mjs'
import {builderCatalogueNoticeAnchor,isBuilderCatalogueNotice} from '~/shared/cms/builder-catalogue.mjs'
import {groupProductCareTitle,productCatalogueDocument,productCatalogueTitle} from '~/shared/cms/product-catalogue.mjs'
import {focusedSharedSetting,newsSharedGroups,newsSharedGroup} from '~/shared/cms/shared-settings.mjs'
import {focusedLinkSetting,linkSettingLocation} from '~/shared/cms/link-settings.mjs'
import {knowledgeRelatedBlock,knowledgeRelatedHref,knowledgeRelatedArticles} from '~/shared/cms/knowledge-related.mjs'
import {knowledgeListDocument,knowledgeListSelectionPath,knowledgeListEnglishTitle,withKnowledgeListEnglishTitle,withKnowledgeListArticleIds,knowledgeListArticles,knowledgeListArticleIds,toggleKnowledgeListArticle,restoreKnowledgeListArticle,withKnowledgeListItems,hasNewKnowledgeArticles,isKnowledgeListSelection} from '~/shared/cms/knowledge-list-heading.mjs'
import {systemCabinetDocument,systemCabinetSectionsPath,systemCabinetSections,withSystemCabinetSections} from '~/shared/cms/system-cabinet-sections.mjs'
import {publicContent} from '~/shared/cms/public-content.mjs'
const props=defineProps<{id:string}>()
const route=useRoute(),router=useRouter(),{api,session,message}=useCmsAdmin()
const brand=props.id==='builder-series'&&typeof route.query.brand==='string'&&route.query.brand!=='view-pages-builders-sakura-kitchen'?route.query.brand:''
const editorApi='page-editors/'+props.id+(brand?'?brand='+encodeURIComponent(brand):'')
const {data:namedPages}=useNuxtData<any[]>('cms-pages')
const pageData=ref<any>(),docs=ref<any[]>([]),bodies=ref<Record<string,any>>({}),baseline=ref<Record<string,any>>({}),error=ref(''),notice=ref(''),busy=ref(false),fieldErrors=ref<any[]>([]),selections=ref<Record<string,string>>({}),locationOpen=ref(false),positionOpen=ref(false),focusedField=ref(''),formRoot=ref<HTMLElement>()
provide('cms-field-errors',fieldErrors);provide('cms-item-selections',selections)
const knowledgeListAvailableArticles=computed<any[]>(()=>{
 const document=docs.value.find(d=>d.id==='knowledge-articles')
 return document?publicContent('data-kitchenGuides',document.publishedBody||{items:[]}).KITCHEN_GUIDE_ARTICLES:pageData.value?.positionPresentation?.knowledgeListArticles||[]
})
const knowledgeListDefaultArticles=computed<any[]>(()=>{
 const items=baseline.value['knowledge-articles']?.items
 return items?items.map((item:any)=>({...item.summary,id:item.id})):knowledgeListAvailableArticles.value
})
const knowledgeListIds=computed<string[]>(()=>knowledgeListArticleIds(bodies.value[knowledgeListDocument],knowledgeListDefaultArticles.value))
const originalKnowledgeListIds=computed<string[]>(()=>knowledgeListArticleIds(baseline.value[knowledgeListDocument],knowledgeListDefaultArticles.value))
const knowledgeListSelected=computed(()=>new Set(knowledgeListIds.value))
const knowledgeListCandidates=computed(()=>{
 const published=new Set(knowledgeListAvailableArticles.value.map(article=>article.id))
 return (bodies.value['knowledge-articles']?.items||[]).map((item:any)=>({...item.summary,id:item.id,enabled:item.enabled,published:published.has(item.id)}))
})
function toggleKnowledgeArticle(id:string,checked:boolean){updateKnowledgeListArticles(toggleKnowledgeListArticle(knowledgeListIds.value,id,checked,originalKnowledgeListIds.value))}
function updateKnowledgeArticleItems(items:any[]){
 const previous=bodies.value['knowledge-articles']?.items||[]
 const list=withKnowledgeListItems(bodies.value[knowledgeListDocument],previous,items,{originalBody:baseline.value[knowledgeListDocument],originalItems:baseline.value['knowledge-articles']?.items||[],articles:knowledgeListDefaultArticles.value})
 bodies.value={...bodies.value,[knowledgeListDocument]:list,'knowledge-articles':{...bodies.value['knowledge-articles'],items}}
}
function knowledgeArticleChanged(item:any){return systemCabinetChanged(item)||knowledgeListSelected.value.has(item.id)!==originalKnowledgeListIds.value.includes(item.id)}
function restoreKnowledgeArticle(item:any){
 if(item.slug==='systemcabinet')restoreSystemCabinet()
 updateKnowledgeListArticles(restoreKnowledgeListArticle(knowledgeListIds.value,originalKnowledgeListIds.value,item.id))
}
const blocks=computed<any[]>(()=>{const named=namedPages.value?.find(p=>p.id===props.id);return workbenchBlocks(props.id,(pageData.value?.blocks||[]).map((b:any)=>({...b,name:named?.blocks.find((n:any)=>n.id===b.id)?.name||b.name})),pageData.value?.positionPresentation?.recentArticles||[])})
const active=computed(()=>blocks.value.find(b=>b.aliases.includes(route.query.block))||blocks.value[0])
const privacyTerms=computed(()=>active.value?.id==='privacy:隱私權條款')
const newsOverviewSettings=computed(()=>active.value?.id==='news:頁面共用設定')
const newsRecent=computed(()=>active.value?.kind==='news-recent')
const franchiseNews=computed(()=>active.value?.kind==='franchise-news')
const builderSeriesCommon=computed(()=>active.value?.id==='builder-series:品牌系列')
const franchisePartnersCommon=computed(()=>active.value?.kind==='franchise-partners')
const franchiseAdvantagesCommon=computed(()=>active.value?.kind==='franchise-advantages')
const franchiseMarketingCommon=computed(()=>active.value?.kind==='franchise-marketing')
const franchiseSupportCommon=computed(()=>active.value?.kind==='franchise-support')
const newsCategoryList=computed(()=>['news-activities:優惠活動列表','news-latest:最新消息列表','news-video:媒體影音列表'].includes(active.value?.id||''))
const newsManagerTitle=computed(()=>props.id==='news-video'?'影音管理':'文章管理')
const newsArticleList=computed(()=>newsRecent.value||franchiseNews.value||active.value?.kind==='news-overview')
const regionField=computed(()=>active.value?.fields.find((field:any)=>field.documentId==='data-storeCases'&&field.path==='regionCities'))
const regionNames=Object.keys(storeRegionCities),storeRegion=ref(regionNames[0]!),regionLabelId=useId()
const homeStoreField=computed(()=>props.id==='home'?active.value?.fields.find((field:any)=>field.documentId===HOME_STORES_ID&&field.path==='stores'):undefined)
const homeStoreSchema=computed(()=>homeStoreField.value?homeStoreListSchema(homeStoreField.value.schema,storeRegion.value):undefined)
const homeStoreScope=HOME_STORES_ID+':stores',homeStoreTarget=ref('')
const cityListPath=computed(()=>`regionCities.${storeRegion.value}`)
const cityListScope='data-storeCases:regionCities.'
function selectStoreRegion(region:string){
 if(regionNames.includes(region))storeRegion.value=region
}
watch(()=>route.query.list,list=>{
 if(props.id==='stores'&&typeof list==='string'&&list.startsWith(cityListScope))selectStoreRegion(list.slice(cityListScope.length))
},{immediate:true})
watch([()=>route.query.list,()=>route.query.item,()=>bodies.value[HOME_STORES_ID]?.stores],()=>{
 const target=String(route.query.list)+':'+String(route.query.item)
 if(props.id!=='home'||route.query.list!==homeStoreScope){homeStoreTarget.value='';return}
 if(homeStoreTarget.value===target)return
 const store=bodies.value[HOME_STORES_ID]?.stores?.find((s:any)=>String(s.id)===String(route.query.item))
 if(store){homeStoreTarget.value=target;selectStoreRegion(store.region)}
},{immediate:true})
function changeStoreRegion(event:Event){
 selectStoreRegion((event.target as HTMLSelectElement).value)
 if(typeof route.query.list==='string'&&(route.query.list.startsWith(cityListScope)||route.query.list===homeStoreScope))
  void router.replace({query:{...route.query,list:undefined,item:undefined}})
}
const workbench={focused:ref(''),editing:ref(''),selection:ref<any>(null),rows:ref<Record<string,any>>({}),baseline,documents:docs,metadata:computed(()=>pageData.value?.rowPresentation||{}),busy,returnFocus:()=>{},position:()=>{positionOpen.value=true},select:(edit:boolean)=>{positionOpen.value=!edit&&window.innerWidth<1024}}
provide('cms-workbench',workbench)
provide('cms-shared-bodies',bodies)
import {sourceGuide} from '~/shared/cms/source-guide.mjs'
import {productPreviewOptions,productPreviewSteps} from '~/shared/cms/product-levels.mjs'
import {copyInfo,productDoc,productNames,productPreview} from '~/shared/cms/shared-copy.mjs'
const seriesPart=computed(()=>props.id==='series'?seriesEditorSection(route.query.seriesPart):null)
const focusedGroup=ref(''),focusedDocument=ref('')
const franchiseCatalogue=computed(()=>active.value?.kind==='franchise-download-catalogue')
const franchiseDownloadCommon=computed(()=>active.value?.kind==='franchise-download-document')
const legacyDownloadGroup=computed(()=>franchiseDownloadSettings.find(group=>route.query.block==='franchise-download:'+group.name))
const sharedInspiration=computed(()=>active.value?.id==='inspiration:頁面共用設定')
const sharedKnowledge=computed(()=>active.value?.id==='knowledge:頁面共用設定')
const sharedNews=computed(()=>active.value?.kind==='news-shared')
const heroImageEditor=computed(()=>{const guide=active.value?.heroEditing;if(guide?.mode!=='shared')return;const link=pageEditorLink('visuals',route.query,guide.block);return {...link,query:{...link.query,field:guide.path}}})
const sharedStoreCases=computed(()=>active.value?.kind==='store-shared')
const knowledgeArticles=computed(()=>active.value?.id==='knowledge:文章管理')
const knowledgeRelated=computed(()=>active.value?.id===knowledgeRelatedBlock)
const relatedArticles=computed(()=>knowledgeRelatedArticles(pageData.value?.positionPresentation?.knowledgeListArticles||[]))
function relatedArticleEditor(id:string){const link=pageEditorLink('knowledge',route.query,'knowledge:文章管理');return {...link,query:{...link.query,list:'knowledge-articles:items',item:id}}}
const systemCabinetFields=computed(()=>knowledgeArticles.value?active.value.fields.filter((f:any)=>isSystemCabinetDocument(f.documentId)):[])
const systemCabinetEditor=ref<any>()
const systemCabinetSectionsField=computed(()=>systemCabinetFields.value.find((f:any)=>f.path===systemCabinetSectionsPath))
function updateSystemCabinetSections(sections:any[]){bodies.value={...bodies.value,[systemCabinetDocument]:withSystemCabinetSections(bodies.value[systemCabinetDocument],sections,baseline.value[systemCabinetDocument])}}
function selectSystemCabinetSection(value:any){focusedGroup.value=value.group;focusedDocument.value=value.documentId;focusedField.value=value.path}
function setSystemCabinetEditor(value:any){systemCabinetEditor.value=value}
const knowledgeSection=computed(()=>legacyKnowledgeSection(route.query.block))
const basePositionBlock=computed(()=>{
 const original=storeCaseContentPosition(active.value,workbench.selection.value,focusedField.value,bodies.value['data-storeCases']?.storeCases)
 const block=original?.displayName?{...original,name:original.displayName}:original
 const newsHero=newsHeroPosition(block,pageData.value?.positionPresentation,focusedDocument.value)
 if(newsHero)return newsHero
 if(knowledgeArticles.value&&focusedDocument.value===knowledgeListDocument&&isKnowledgeListSelection(focusedField.value))return {...block,name:'廚房裝修指南列表頁',kind:'knowledge-list',previewPage:'/knowledge#kitchen-guide-heading'}
 if(knowledgeRelated.value)return {...block,previewPage:knowledgeRelatedHref}
 if(newsOverviewSettings.value&&focusedField.value.startsWith('newsOverviewEntry'))return {...block,previewPage:(pageData.value?.positionPresentation?.overviewEntryPath||'/news/latest')+'#article-header-categories'}
 const location=fieldLocationTarget(focusedDocument.value,focusedField.value,bodies.value)
 if(location&&active.value?.id!=='knowledge:文章管理')return {...block,previewPage:location.href,fieldLocation:location}
 const builderTarget=builderCommonTarget(block,focusedField.value,workbench.selection.value,bodies.value,workbench.focused.value===workbench.selection.value?.scope)
 if(builderTarget)return {...block,previewPage:builderTarget}
 if(block?.kind==='builders-brand-intro'&&(isBuilderBrandHeading(focusedField.value)||['copy.text15','copy.text16'].includes(focusedField.value)))return {...block,previewPage:'/builders#'+builderBrandHeadingAnchor(focusedField.value,bodies.value['data-builders'])}
 if(block?.kind==='builders-brand-intro'&&workbench.focused.value==='data-builders:builderBrandCards'&&workbench.selection.value?.path==='builderBrandCards'){const card=workbench.selection.value.value;return {...block,previewPage:'/builders#builders-brand-'+encodeURIComponent(card.id)}}
 if(block?.kind==='franchise-news'&&(!workbench.editing.value||isFranchiseNewsHeading(focusedField.value)||['copy.field62','copy.text63'].includes(focusedField.value)))return {...block,previewPage:'/franchising/intro#'+franchiseNewsAnchor(focusedField.value,workbench.selection.value,bodies.value['news-articles']?.items)}
 if(block?.kind==='franchise-faq'||block?.id==='franchise:加盟資料下載入口')return {...block,previewPage:'/franchising/intro#'+franchiseFaqAnchor(focusedField.value,workbench.selection.value)}
 if(block?.kind==='franchise-support')return {...block,previewPage:'/franchising/intro#'+franchiseSupportAnchor(focusedField.value,workbench.selection.value)}
 if(block?.kind==='franchise-marketing')return {...block,previewPage:'/franchising/intro#'+franchiseMarketingAnchor(focusedField.value,workbench.selection.value)}
 if(block?.kind==='franchise-invitation')return {...block,previewPage:'/franchising/intro#'+franchiseInvitationAnchor(focusedField.value)}
 if(block?.kind==='franchise-advantages')return {...block,previewPage:'/franchising/intro#'+franchiseAdvantageAnchor(focusedField.value,workbench.selection.value,bodies.value['data-franchise']?.franchiseAdvantages)}
 if(block?.kind==='franchise-partners')return {...block,previewPage:'/franchising/intro#'+franchisePartnerAnchor(focusedField.value,workbench.selection.value)}
 if(sharedStoreCases.value)return storeCaseSharedPosition(block,pageData.value?.positionPresentation,focusedGroup.value,String(route.query.block||''),focusedField.value)
 if(block?.kind==='builder-catalogue-cards'&&focusedGroup.value===builderCatalogueNoticeAnchor)
  return {...block,previewPage:'/builders/catalogues#'+builderCatalogueNoticeAnchor}
 if(franchiseCatalogue.value&&focusedGroup.value==='franchise-pdf-actions')
  return {...block,previewPage:'/franchising/download#franchise-pdf-actions'}
 if(franchiseDownloadCommon.value){
  const group=franchiseDownloadSettings.find(group=>group.fields.includes(focusedField.value)||group.name===focusedGroup.value)
   ||(!focusedField.value?legacyDownloadGroup.value:undefined)
  if(group)return {...block,name:group.name,previewPage:'/franchising/download#'+group.anchor}
 }
 if(newsArticleList.value&&!workbench.editing.value)return {...block,previewPage:block.href}
 if(sharedNews.value){
  const group=newsSharedGroup(block,focusedGroup.value,focusedField.value)
  const anchor=newsSharedGroups[group as keyof typeof newsSharedGroups]?.anchor||'article-header-categories'
  const path=pageData.value?.positionPresentation?.detailPath||block.href.split('#')[0]
  return {...block,sharedGroup:group,fields:block.fields.filter((f:any)=>f.formGroup===group),previewPage:path+'#'+anchor}
 }
 if(homeStoreField.value)return {...block,homeStoreRegion:storeRegion.value}
 if(regionField.value)return {...block,storeRegion:storeRegion.value,previewPage:`/gallery?region=${encodeURIComponent(storeRegion.value)}#gallery-filter-title`}
 if(seriesPart.value&&block)return {...block,name:seriesPart.value.name,seriesPart:seriesPart.value.id}
 if(knowledgeArticles.value){
  if(workbench.selection.value?.value?.slug==='systemcabinet'&&focusedDocument.value===systemCabinetDocument&&focusedField.value.startsWith('articleSections.')){
   const section=systemCabinetSections(bodies.value[systemCabinetDocument])[Number(focusedField.value.split('.')[1])]
   if(section?.kind==='content')return {...block,name:'文章內文',systemSection:section.content,previewPage:knowledgeArticlePath+'#cms-system-section-'+section.id,fields:[]}
  }
  const articleFocus=knowledgeArticleFocus(workbench.selection.value,focusedField.value)
  if(articleFocus)return {...block,fields:block.fields.filter((f:any)=>!isSystemCabinetDocument(f.documentId)),previewPage:articleFocus.href}
  const group=focusedGroup.value||knowledgeSection.value
  const section=knowledgeArticleSections[group as keyof typeof knowledgeArticleSections]
  if(section&&workbench.selection.value?.value?.slug==='systemcabinet'){
   return {...block,name:section.title,kind:section.kind,fields:systemCabinetFields.value.filter((f:any)=>f.formGroup===group),previewPage:knowledgeArticlePath+(section.anchor?'#'+section.anchor:'')}
  }
  return {...block,fields:block.fields.filter((f:any)=>!isSystemCabinetDocument(f.documentId))}
 }
 if(sharedKnowledge.value){
  const previous=typeof route.query.block==='string'?route.query.block.split(':').at(-1):''
  const group=focusedGroup.value||(Object.hasOwn(knowledgeSharedSections,previous||'')?previous:'文章底部返回按鈕')
  const section=knowledgeSharedSections[group as keyof typeof knowledgeSharedSections]
  if(section){
   const path=group==='延伸文章按鈕'?knowledgeArticlePath:pageData.value?.positionPresentation?.detailPath
   return {...block,name:section.title,...section,fields:block.fields.filter((f:any)=>f.formGroup===group),previewPage:path?path+'#'+section.anchor:block.href}
  }
 }
 const detail=pageData.value?.positionPresentation?.detailCase?.route
 if(block?.preview==='inspiration-breadcrumb'&&focusedGroup.value==='breadcrumb-detail'&&detail)
  return {...block,previewPage:detail+'#design-inspiration-breadcrumb'}
 if(!sharedInspiration.value)return block
 const previous=typeof route.query.block==='string'?route.query.block.split(':').at(-1):''
 const legacyGroup=previous==='整頁共用文字'?'案例內頁文字':previous
 const selectedGroup=focusedGroup.value||legacyGroup
 if(selectedGroup==='顯示與搜尋設定')return {...block,preview:'inspiration-page',href:'/design-inspiration'}
 const target=inspirationSharedGroups[selectedGroup as keyof typeof inspirationSharedGroups]
 if(!target)return block
 return {...block,preview:target.preview,href:target.anchor?'/design-inspiration#'+target.anchor:detail||block.href}
})
const sharedFocus=computed(()=>focusedSharedSetting(basePositionBlock.value,bodies.value,focusedField.value,focusedDocument.value))
const focusedLink=computed(()=>focusedLinkSetting(basePositionBlock.value,bodies.value,workbench.selection.value,focusedField.value,focusedDocument.value))
const positionBlock=computed<any>(()=>{
 const raw=templatePosition.value
 if(!brand||!raw||!pageData.value?.href)return raw
 const adapt=(href?:string)=>href?.replace('/builders/sakura-kitchen',pageData.value.href)
 return {...raw,href:adapt(raw.href),previewPage:adapt(raw.previewPage||raw.href)}
})
const templatePosition=computed(()=>{
 const block=basePositionBlock.value,target=focusedLink.value
 if(newsOverviewSettings.value&&focusedField.value.startsWith('newsOverviewEntry'))return block
 if(!target)return sharedFocus.value?.href?{...block,previewPage:sharedFocus.value.href}:block
 const selected=workbench.selection.value
 const base=block?.previewPage||(props.id==='home'?'/':itemWebsitePath(selected?.documentId,selected?.value)||selected?.href)||block?.href||pageData.value?.href||'/'
 return {...block,previewPage:linkSettingLocation(target,block,bodies.value,base)}
})
const positionSelection=computed(()=>{
 if(newsOverviewSettings.value&&(!focusedField.value||focusedField.value==='copy.text3'))return undefined
 if(sharedFocus.value)return sharedFocus.value.retainSelection?workbench.selection.value:undefined
 if(focusedLink.value)return focusedLink.value.item&&focusedLink.value.documentId===workbench.selection.value?.documentId?workbench.selection.value:undefined
 return knowledgeArticles.value&&positionBlock.value?.previewPage&&!knowledgeArticleFocus(workbench.selection.value,focusedField.value)?undefined:workbench.selection.value
})
watch(()=>route.query.block,()=>{focusedGroup.value='';focusedField.value='';focusedDocument.value='';if(pageData.value&&knowledgeSection.value)void openSystemCabinet()})

const navigationBlocks=computed(()=>seriesPart.value?seriesEditorSections:blocks.value)
const currentLocation=computed(()=>seriesPart.value?.id||active.value?.id)
async function chooseLocation(id:string){
 if(!seriesPart.value)return selectBlock(id)
 locationOpen.value=false
 focusedField.value=''
 await router.replace({query:{...route.query,seriesPart:id}})
 await nextTick()
 formRoot.value?.querySelector<HTMLElement>(workbench.editing.value?'.cms-item-editor-heading':'.cms-block-title')?.focus({preventScroll:true})
}
function seriesLocation(path:string){
 return seriesPart.value&&path.startsWith('/home-style/')&&!path.includes('#')?path+'#'+seriesPart.value.anchor:path
}

provide('cms-media-context',computed(()=>pageMedia(docs.value,bodies.value,blocks.value)))
const seriesCatalogueCommon=computed(()=>['series-catalogue:型錄管理','builder-catalogues:型錄管理'].includes(active.value?.id))
const serviceFlowCommon=computed(()=>active.value?.id==='service:服務流程')
const collections=computed(()=>active.value?.fields.filter((f:any)=>f.schema.type==='array'&&!systemCabinetFields.value.includes(f))||[])
const longArticleEditing=computed(()=>['news-articles:items','knowledge-articles:items','data-storeCases:storeCases','custom-cases:items'].includes(workbench.editing.value))
const franchiseFaq=computed(()=>active.value?.kind==='franchise-faq')
const faqCover=computed(()=>bodies.value[franchiseMarqueeDocument]?.copy?.field53)
const editableBlockFields=(block:any)=>block?.fields||[]
const guidance=computed(()=>sourceGuide(active.value?.id,active.value?.kind))
const sampleBrand=ref('sakura')
const detailId=ref('')
watch(()=>active.value?.id,()=>{detailId.value=''})
function openDetail(id:string){
 detailId.value=id
 nextTick(()=>document.querySelector('.detail-editor')?.scrollIntoView({block:'nearest'}))
}
const productHeadingScope=ref<'common'|'brand'|'page'>('page')
const productBrand=computed(()=>props.id==='products-shared'?sampleBrand.value:props.id.slice(9))
const productLevels=computed(()=>pageData.value?.positionPresentation?.productLevels?.[productBrand.value])
const productField=computed(()=>{
 const fields=active.value?.fields?.filter((f:any)=>f.documentId===productDoc&&f.schema.sharedCopy)
 const field=fields?.find((f:any)=>f.path===focusedField.value)||fields?.[0]
 return field&&copyInfo(productDoc,field.path)
})
const productPages=computed(()=>productPreviewOptions(productBrand.value,productField.value?.area,productLevels.value))
const selectedProductPage=ref('')
const productPage=computed(()=>{
 const pages=productPages.value
 if(productField.value?.page==='all')return '/products/'+productBrand.value+'/all'
 if(productField.value?.page==='detail')return productLevels.value?.detail||''
 return pages.find(p=>p.path===selectedProductPage.value)?.path||pages[0]?.path||''
})
const productSteps=computed(()=>productPreviewSteps(productPages.value,productPage.value))
function changeProductPage(event:Event){
 selectedProductPage.value=(event.target as HTMLSelectElement).value
 if(productField.value?.page){focusedField.value='';focusedDocument.value=''}
}
watch([productBrand,()=>active.value?.id],()=>{selectedProductPage.value=''})
watch(()=>active.value?.id,()=>{productHeadingScope.value='page'})
watch(()=>pageData.value?.positionPresentation?.productLevels,levels=>{
 if(props.id!=='products-shared'||!levels||levels[sampleBrand.value]?.published)return
 sampleBrand.value=Object.keys(levels).find(key=>levels[key].published)||'sakura'
})
const visibleFields=computed(()=>editableBlockFields(active.value))
const hardwareTitleField=computed(()=>props.id==='product-catalogue'?visibleFields.value.find((f:any)=>f.path==='copy.kitchenwareTitle'):undefined)
function catalogueDisplayName(row:any){return productCatalogueTitle(row,bodies.value[productCatalogueDocument]?.copy)}
function restoreHardwareTitle(){
 const field=hardwareTitleField.value
 if(field)update(field,valueAt(baseline.value[field.documentId],field.path))
}
function productCatalogueItemSchema(schema:any,id:string){
 if(id!=='kitchenware-2026')return schema
 return {...schema,fields:{...schema.fields,title:{...schema.fields.title,hidden:true}}}
}
function editCatalogueItem(field:any,index:number,value:any){
 const rows=[...pageFieldValue(bodies.value,field)]
 rows[index]=value
 update(field,rows)
}
const builderNoticeFields=computed<any[]>(()=>active.value?.kind==='builder-catalogue-cards'
 ?visibleFields.value.filter((f:any)=>isBuilderCatalogueNotice(f.path)):[])
const homeOneSettings=computed<any[]>(()=>active.value?.kind==='builders-home-one'?visibleFields.value.filter((f:any)=>f.schema.format==='media'):[])
const homeOneThumbnail=computed(()=>builderHomeOneImage(bodies.value[builderHomeOneDocument]?.copy,builderHomeOneImages[1]).src)
function updateHomeOneService(field:any,index:number,path:'title'|'copy',value:string){
 const services=pageFieldValue(bodies.value,field)
 update(field,services.map((service:any,i:number)=>i===index?{...service,[path]:path==='copy'?value.split('\n'):value}:service))
}
const caseManagement=computed(()=>active.value?.preview==='inspiration-cases')
const publishedCustomCases=computed(()=>docs.value.find(d=>d.id==='custom-cases')?.publishedBody?.items||[])
const headerId='view-components-SiteHeader'
const catalogueIndex=computed(()=>bodies.value[headerId]?.leftNav?.findIndex(usesDesktopCatalogue)??-1)
const catalogueFields=computed(()=>active.value?.id==='menu:左側主導覽'&&catalogueIndex.value>=0
 ?active.value.fields.filter((f:any)=>desktopCatalogueFields.includes(f.path)):[])
const seriesMenuFields=computed<any[]>(()=>active.value?.id==='menu:左側主導覽'?active.value.fields.filter((field:any)=>headerSeriesFields.includes(field.path)):[])
provide('cms-header-series-settings',{fields:seriesMenuFields,value:(field:any)=>pageFieldValue(bodies.value,field),update:(field:any,value:any)=>update(field,value)})
provide('cms-header-series-cards',computed(()=>pageData.value?.positionPresentation?.seriesCards))
watch([()=>route.query,()=>bodies.value[headerId]?.leftNav],()=>{if(props.id!=='menu')return;const query=headerSeriesEditorTarget(route.query,bodies.value[headerId]);if(query)void router.replace({query})},{immediate:true})
const commonFields=computed<any[]>(()=>{
 const body=bodies.value[franchiseMarqueeDocument]
 const repeated=active.value?.kind==='franchise-marquee'?franchiseMarqueeRows.filter(row=>valueAt(body,row.image)===valueAt(body,row.loop)).map(row=>row.loop):[]
 return visibleFields.value.filter((f:any)=>!f.schema.productDetails&&(!seriesPart.value||!f.schema.sharedCopy||copyInfo(f.documentId,f.path)?.area===seriesPart.value.id)&&f.schema.type!=='array'&&!f.schema.advanced&&f!==hardwareTitleField.value&&!catalogueFields.value.includes(f)&&!seriesMenuFields.value.includes(f)&&!systemCabinetFields.value.includes(f)&&!homeOneSettings.value.includes(f)&&!builderNoticeFields.value.includes(f)&&!repeated.includes(f.path))
})
const careTitleHelpId=useId()
const listCommonFields=computed<any[]>(()=>active.value?.kind==='product-care'?groupProductCareTitle(commonFields.value):commonFields.value)
const homeListCommon=computed(()=>props.id==='home'&&active.value?.id!=='home:主視覺輪播'&&collections.value.length>0&&commonFields.value.length>0)
const defaultListCommon=computed(()=>collections.value.length>0&&commonFields.value.length>0&&!privacyTerms.value&&!franchiseCatalogue.value&&!newsOverviewSettings.value&&!seriesCatalogueCommon.value&&!serviceFlowCommon.value&&!franchisePartnersCommon.value&&!franchiseAdvantagesCommon.value&&!franchiseMarketingCommon.value&&!franchiseSupportCommon.value&&!franchiseFaq.value&&!franchiseNews.value&&!builderSeriesCommon.value&&!homeListCommon.value)
const partnerSettings=computed(()=>builderCommonGroups(active.value,commonFields.value).length?builderCommonGroups(active.value,commonFields.value):active.value?.kind==='builders-brand-intro'?[{title:'區塊標題',help:'品牌清單上方的共用中英文標題，不會更改各品牌卡片名稱。',fields:['copy.brandEnglishLabel','copy.text9','copy.brandEnglishTitleFirst','copy.brandEnglishTitleSecond'].flatMap(path=>commonFields.value.filter(f=>f.path===path))},{title:'區塊介紹',help:'顯示在區塊標題下方、品牌卡片上方。',fields:commonFields.value.filter(f=>f.path==='copy.text11')},{title:'即將推出卡片文字',help:'所有即將推出卡片共用的兩行文字，與上方區塊標題分開設定。',fields:commonFields.value.filter(f=>['copy.text15','copy.text16'].includes(f.path))}]:franchiseNews.value?[{title:'區塊標題',help:'文章清單上方的共用標題，不會更改各篇文章標題。',fields:commonFields.value.filter(f=>isFranchiseNewsHeading(f.path))},{title:'查看更多按鈕',help:'文章清單下方的按鈕文字與前往頁面。',fields:commonFields.value.filter(f=>['copy.text63','copy.field62'].includes(f.path))}]:franchiseFaq.value?[{title:'區塊標題',help:'顯示在問答與下載卡片上方，所有問題共用。',fields:commonFields.value.filter(f=>isFranchiseFaqHeading(f.path))}]:active.value?.kind==='franchise-marketing'?[{title:'區塊標題',help:'顯示在文章輪播上方與左側；不會更改文章卡片標題。',fields:commonFields.value.filter(f=>isFranchiseMarketingHeading(f.path))},{title:'區塊介紹',help:'顯示在區塊標題下方、文章輪播上方。',fields:commonFields.value.filter(f=>f.path==='copy.text42')}]:active.value?.kind==='franchise-partners'?[{title:'區塊標題',help:'顯示在影片上方與左側的區塊標題。',fields:commonFields.value.filter(f=>isFranchisePartnerHeading(f.path))},{title:'共用影片',help:'此區塊共用一支影片；下方人物分享是獨立的文字與照片。',fields:commonFields.value.filter(f=>!isFranchisePartnerHeading(f.path))}]:active.value?.kind==='franchise-advantages'?[{title:'區塊標題',help:'官網優勢卡片左側的中英文標題。',fields:commonFields.value.filter(f=>isFranchiseAdvantageHeading(f.path))},{title:'區塊介紹',help:'顯示在左側標題下方。',fields:commonFields.value.filter(f=>f.path==='copy.text30')},{title:'卡片編號文字',help:'六張優勢卡片編號後方共用的文字；不是左側大型組別數字。',fields:commonFields.value.filter(f=>f.path==='copy.text31')}]:[])
const brochureSettings=computed(()=>franchiseDownloadCommon.value?commonFields.value.filter(f=>franchiseDownloadActions.includes(f.path)):[])
const downloadSettings=computed(()=>franchiseDownloadCommon.value?franchiseDownloadSettings.map(group=>({...group,fields:commonFields.value.filter(f=>group.fields.includes(f.path))})):[])
const mainFields=computed(()=>commonFields.value.filter(f=>!brochureSettings.value.includes(f)&&!downloadSettings.value.some(group=>group.fields.includes(f))))
const franchiseHeroSettings=computed(()=>franchiseHeroGroups(active.value,mainFields.value))
const mainSectionSettings=computed(()=>!active.value?.secondary&&mainFields.value.some(f=>sectionHeadingLabel(f.schema.sharedSetting?.sourceLabel||f.label)))
const homeSingleCommon=computed(()=>props.id==='home'&&!collections.value.length&&mainSectionSettings.value)
const homeStoreEnglishFirstParts=computed<any[]>(()=>homeStoreField.value?commonFields.value.filter(f=>f.documentId===HOME_STORES_ID&&['copy.englishTitleFirst','copy.englishTitleSecond'].includes(f.path)):[])
const homeCommonFields=computed(()=>{
 const fields=homeSingleCommon.value?mainFields.value:commonFields.value
 return homeStoreEnglishFirstParts.value.length===2?fields.filter(f=>f.documentId!==HOME_STORES_ID||f.path!=='copy.englishTitleSecond'):fields
})
function updateHomeStoreEnglishFirstTitle(value:string){
 const body=bodies.value[HOME_STORES_ID]
 bodies.value={...bodies.value,[HOME_STORES_ID]:{...body,copy:withHomeStoreEnglishFirstTitle(body.copy,value,baseline.value[HOME_STORES_ID].copy)}}
}
function updateKnowledgeListEnglishTitle(value:string){
 const body=bodies.value[knowledgeListDocument]
 bodies.value={...bodies.value,[knowledgeListDocument]:{...body,copy:withKnowledgeListEnglishTitle(body.copy,value,baseline.value[knowledgeListDocument].copy)}}
}
function updateKnowledgeListArticles(ids:string[]){
 bodies.value={...bodies.value,[knowledgeListDocument]:withKnowledgeListArticleIds(bodies.value[knowledgeListDocument],ids,baseline.value[knowledgeListDocument],knowledgeListDefaultArticles.value,hasNewKnowledgeArticles(bodies.value['knowledge-articles']?.items||[],baseline.value['knowledge-articles']?.items||[]))}
}
const sharedFormGroups=computed(()=>{
 const groups=sharedStoreCases.value?storeCaseSharedSections:sharedNews.value?newsSharedGroups:sharedKnowledge.value?knowledgeSharedSections:inspirationSharedGroups
 return Object.entries(groups).map(([key,group])=>({
  key,title:'title' in group?group.title:key,help:'help' in group?group.help:'',fields:commonFields.value.filter((f:any)=>f.formGroup===key),
 })).filter(group=>group.fields.length)
})
const systemCabinetGroups=computed(()=>Object.entries(knowledgeArticleSections).map(([key,section])=>({
 key,title:section.title,fields:systemCabinetFields.value.filter((f:any)=>f.formGroup===key),
})).filter(group=>group.fields.length))
function systemCabinetChanged(item:any){
 return item?.slug==='systemcabinet'&&systemCabinetFields.value.some((f:any)=>JSON.stringify(pageFieldValue(bodies.value,f))!==JSON.stringify(pageFieldValue(baseline.value,f)))
}
function restoreSystemCabinet(){
 for(const field of systemCabinetFields.value)update(field,pageFieldValue(baseline.value,field))
}
function focusSystemCabinet(group=''){
 if(group==='系統櫃文章返回按鈕'){formRoot.value?.querySelector<HTMLElement>('[data-position-group="系統櫃文章返回按鈕"] > summary')?.focus();return}
 systemCabinetEditor.value?.open(group)
}
watch([knowledgeSection,workbench.editing],async ([group,editing])=>{
 if(!group||editing!=='knowledge-articles:items')return
 await nextTick()
 focusSystemCabinet(group)
},{flush:'post'})
async function openSystemCabinet(block=typeof route.query.block==='string'?route.query.block:'knowledge:系統櫃材質重點'){
 const list='knowledge-articles:items'
 const article=bodies.value['knowledge-articles']?.items?.find((item:any)=>item.slug==='systemcabinet')
 if(!article)return
 const item=itemKey(article,0)
 if(route.query.block!==block||route.query.list!==list||route.query.item!==item||route.query.legacy)
  await router.replace({query:{...route.query,legacy:undefined,block,list,item}})
}
function navigationRelatedFields(item:any){
 const index=bodies.value[headerId]?.leftNav?.indexOf(item),tracked=workbench.rows.value[headerId+':leftNav']
 const original=tracked?.saved[tracked.order[index]]
 return usesSeriesSettings(item,original)?seriesMenuFields.value:usesDesktopCatalogue(item)?catalogueFields.value:[]
}
function catalogueChanged(item:any){
 const fields=navigationRelatedFields(item)
 return fields.some((f:any)=>pageFieldValue(bodies.value,f)!==pageFieldValue(baseline.value,f))
}
function restoreCatalogue(item:any){
 for(const field of navigationRelatedFields(item))update(field,pageFieldValue(baseline.value,field))
}
async function openCatalogueEditor(){
 const index=catalogueIndex.value
 if(index<0)return
 const list=headerId+':leftNav',item=workbench.rows.value[list]?.order[index]??itemKey(bodies.value[headerId].leftNav[index],index)
 await router.replace({query:{...route.query,block:'menu:左側主導覽',list,item}})
}
const settingGroups=computed(()=>{
 const groups=new Map<string,{title:string;readingGroup?:string;genericImageGroup:boolean;formGroup?:string;fields:any[]}>()
 for(const field of visibleFields.value){
  if(!field.schema.advanced||systemCabinetFields.value.includes(field))continue
  const {readingGroup,imageReading}=field.schema
  const key=readingGroup||field.documentId+':'+field.path
  const genericImageGroup=!!imageReading&&(!readingGroup||readingGroup==='圖片')
  if(!groups.has(key))groups.set(key,{title:readingGroup||imageReading?auxiliarySettingsTitle(readingGroup,genericImageGroup):field.schema.disclosureTitle||field.label,readingGroup,genericImageGroup,formGroup:field.formGroup,fields:[]})
  groups.get(key)!.fields.push(field)
 }
 return Array.from(groups.values())
})
const positionPresentation=computed(()=>({...pageData.value?.positionPresentation,rows:pageData.value?.rowPresentation,...(props.id==='knowledge'?{knowledgeListArticles:knowledgeListAvailableArticles.value,blockImages:{...pageData.value?.positionPresentation?.blockImages,'knowledge:廚房裝修指南列表頁':knowledgeListArticles(knowledgeListAvailableArticles.value,bodies.value[knowledgeListDocument]?.listArticleIds)[0]?.cover||''}}:{})}))
function blockPicture(block:any){
 if(seriesPart.value){
  const item=workbench.selection.value?.value
  return firstImage(block.id==='intro'?item?.suites:block.fields.map((key:string)=>item?.[key]))
 }
 if(block.kind==='news-shared'&&positionPresentation.value.detailSample?.image)return positionPresentation.value.detailSample.image
 return pagePositionContent(block,bodies.value,positionPresentation.value).thumbnail
}
function trackField(event:FocusEvent){
 const target=event.target as HTMLElement
 if(target.closest('[data-cms-keep-field]'))return
 const path=target.closest('[data-cms-path]')?.getAttribute('data-cms-path')||''
 if(!path)return
 focusedField.value=path
 if(newsOverviewSettings.value&&path==='copy.text3'){workbench.focused.value='news-category-title';if(workbench.editing.value==='view-pages-news-index:newsCategories')workbench.editing.value=''}
 focusedDocument.value=target.closest('[data-cms-document]')?.getAttribute('data-cms-document')||''
 const common=focusedSharedSetting(active.value,bodies.value,path,focusedDocument.value)
 if(common&&!common.retainSelection){workbench.focused.value='shared:'+focusedDocument.value+':'+path;if(active.value?.fields.some((f:any)=>f.schema.type==='array'&&workbench.editing.value===f.documentId+':'+f.path))workbench.editing.value=''}
 const group=target.closest<HTMLElement>('[data-position-group]')?.dataset.positionGroup
 if(group||(franchiseDownloadCommon.value||franchiseCatalogue.value||builderNoticeFields.value.length)&&focusedField.value)focusedGroup.value=group||''
 if(active.value?.preview==='inspiration-breadcrumb'&&focusedField.value.startsWith('copy.breadcrumb'))
  focusedGroup.value=focusedField.value==='copy.breadcrumbDetail'?'breadcrumb-detail':''
}
watch([()=>active.value?.id,storeRegion],()=>{workbench.focused.value='';workbench.editing.value='';workbench.selection.value=null;focusedField.value=''},{flush:'sync'})
function closeItem(){workbench.editing.value='';workbench.returnFocus()}
function preparePreview(){previewPath.value=props.id==='home'||locationHref.value===active.value?.href?'':locationHref.value;showPreview()}
const title=computed(()=>props.id==='builder-series'?(brand?pageData.value?.title||'廚房品牌':'SAKURA KITCHEN'):namedPages.value?.find(p=>p.id===props.id)?.title||pageData.value?.title||(props.id==='home'?'首頁':'修改頁面'))
const modified=computed(()=>blocks.value.filter(b=>editableBlockFields(b).some((f:any)=>{
 const value=(source:Record<string,any>)=>{
  const field=pageFieldValue(source,f)
  return f.schema.recentArticleIds?recentArticleIndexes(field,f.schema.recentArticleIds).map(index=>field[index]):field
 }
 return JSON.stringify(value(bodies.value))!==JSON.stringify(value(baseline.value))
})))
const dirty=computed(()=>modified.value.length>0),pending=computed(()=>hasPageChanges(blocks.value,Object.fromEntries(docs.value.map(d=>[d.id,d.publishedBody])),baseline.value))
const impactContext=computed(()=>({supportDestination:bodies.value['view-pages-franchising-intro']?.copy?.supportDestination,productExamples:pageData.value?.positionPresentation?.productExamples,productLevels:pageData.value?.positionPresentation?.productLevels,[productDoc]:bodies.value[productDoc],'data-kitchenSeries':bodies.value['data-kitchenSeries'],brandRoute:brand?pageData.value?.href:undefined,brandTitle:pageData.value?.title,heroTitlePages:pageData.value?.positionPresentation?.heroTitlePages,caseDetailRoute:pageData.value?.positionPresentation?.detailCase?.route,newsDetailRoute:pageData.value?.positionPresentation?.detailPath,knowledgeListArticles:knowledgeListAvailableArticles.value}))
const changeDetails=computed(()=>pageChanges(blocks.value,docs.value,baseline.value,bodies.value,impactContext.value)),changesOpen=ref(false)
const withdrawal=computed(()=>withdrawalLabel(docs.value,pageData.value))
const status=computed(()=>dirty.value?`尚未儲存 · ${changeDetails.value.length} 處修改`:pending.value?'已儲存，官網尚未更新':'官網已更新')
const shared=computed(()=>changeImpacts(changeDetails.value).filter(i=>i.href.split('#')[0]!==pageData.value?.href.split('#')[0]||/全站|所有官網頁面/.test(i.label)))
const returnLink=computed(()=>{if(props.id==='builder-series')return '/admin/content?section=builders&sitePage=builder-series';const cases=props.id===storeCasesPageId&&caseManagementReturn(route.query);if(cases)return cases;const {sitePage,block,edit,part,seriesPart,legacy,field,item,list,submenu,create,returnPath,returnSection,...query}=route.query;if(typeof returnSection==='string')query.section=returnSection;return{path:returnPath==='/admin/content'?'/admin/content':props.id==='home'?'/admin':'/admin/content',query}})
const activeDocs=computed(()=>docs.value.filter(d=>visibleFields.value.some((f:any)=>f.documentId===d.id)))
const unpublishDocuments=computed(()=>docs.value.filter(d=>d.publishedId&&(!pageData.value?.unpublishIds||pageData.value.unpublishIds.includes(d.id))))
const impacts=computed(()=>{
 const block=storeCaseContentPosition(active.value,workbench.selection.value,focusedField.value)
 if(block?.kind==='products'&&detailId.value)return [{label:workbench.selection.value?.caption||'商品內頁',href:locationHref.value}]
 if(productField.value?.area==='list'){
  if(productHeadingScope.value==='page'){
   const page=productLevels.value?.pages?.find((p:any)=>p.path===productPage.value)
   return page?[{label:productNames[productBrand.value as keyof typeof productNames]+' → '+page.title,href:locationHref.value}]:[]
  }
  const path=productHeadingScope.value==='common'?'shared_listEnglish':'PRODUCT_BRANDS.'+productBrand.value+'.listEnglish'
  return blockImpacts({...block,fields:block.fields.filter((f:any)=>f.path===path)},[],impactContext.value)
 }
 const impactDocs=knowledgeArticles.value?docs.value:activeDocs.value
 const changes=pending.value?pageChanges(blocks.value,impactDocs,Object.fromEntries(impactDocs.map(d=>[d.id,d.publishedBody??d.body])),bodies.value,impactContext.value):changeDetails.value
 if(knowledgeArticles.value&&changes.length&&changes.every((change:any)=>change.documentId===knowledgeListDocument&&isKnowledgeListSelection(change.path)))return changeImpacts(changes)
 if(franchiseFaq.value){
  const related=changes.filter((change:{blockId?:string;documentId:string;path:string})=>change.blockId===block.id||visibleFields.value.some((f:any)=>f.documentId===change.documentId&&f.path===change.path))
  return related.length?changeImpacts(related):blockImpacts({...block,fields:visibleFields.value},[],impactContext.value)
 }
 if(franchiseNews.value&&!changes.some((change:{blockId?:string})=>change.blockId===block.id))
  return blockImpacts({...block,fields:block.fields.filter((f:any)=>f.documentId!=='news-articles')},[],impactContext.value)
 if(!newsRecent.value)return blockImpacts(block,changes,impactContext.value)
 const item=workbench.selection.value?.value?.id
 const edited=changes.filter((change:{blockId?:string;documentId:string;rowId?:string|number})=>change.blockId===block.id||(item!==undefined&&change.documentId==='news-articles'&&change.rowId===item))
 return edited.length?changeImpacts(edited):blockImpacts({...block,fields:block.fields.filter((f:any)=>!f.schema.recentArticleIds)},[],impactContext.value)
})
const payload=(action:string)=>({action,documents:docs.value.map(d=>({id:d.id,revision:d.revision,body:bodies.value[d.id]}))})
async function selectBlock(id:string){locationOpen.value=false;await router.replace({query:{...route.query,block:id,legacy:undefined,field:undefined,list:undefined,item:undefined,submenu:undefined}});await nextTick();formRoot.value?.querySelector<HTMLElement>('.cms-block-title')?.focus({preventScroll:true})}
function update(f:any,value:any){
 const body=bodies.value[f.documentId]
 const next=f.documentId==='data-builders'&&f.path==='builderBrandCards'?updateBuilderBrandCards(body,value,baseline.value[f.documentId]):f.documentId===franchiseMarqueeDocument&&active.value?.kind==='franchise-marquee'?updateFranchiseMarqueeImage(body,f.path,value)
  :f.documentId===franchiseMarqueeDocument&&active.value?.id==='franchise:加盟資料下載入口'&&f.path==='copy.field52'?updateFranchiseFaqDestination(body,value):withValue(body,f.path,value)
 bodies.value={...bodies.value,[f.documentId]:next}
}
async function load(){error.value='';try{const result=await api(editorApi,{timeout:20000,retry:0});if(!Array.isArray(result?.documents)||!Array.isArray(result?.blocks))throw Error('伺服器未回傳完整頁面內容，請確認連線後重試。');workbench.rows.value={};pageData.value=result;docs.value=result.documents;bodies.value=Object.fromEntries(result.documents.map((d:any)=>[d.id,d.body]));baseline.value=JSON.parse(JSON.stringify(bodies.value));if(props.id==='knowledge'&&!active.value?.secondary&&(isSystemCabinetDocument(route.query.legacy)||knowledgeSection.value)){
 await openSystemCabinet(knowledgeSection.value?String(route.query.block):'knowledge:系統櫃材質重點')
 }else if(route.query.legacy){const b=result.blocks.find((b:any)=>b.fields.some((f:any)=>f.documentId===route.query.legacy));if(b)await router.replace({query:{...route.query,block:b.id,legacy:undefined}})}if(props.id==='menu'&&route.query.block==='menu:展開選單中的型錄入口')await openCatalogueEditor()}catch(e){error.value=message(e)}}
async function focusError(){const issue=fieldErrors.value[0];if(!issue)return;const block=[active.value,...blocks.value].find(b=>editableBlockFields(b).some((f:any)=>{
 if(f.documentId!==issue.documentId||!(issue.path===f.path||issue.path.startsWith(f.path+'.')))return false
 const ids=f.schema.rowIds||f.schema.recentArticleIds
 if(!ids)return true
 const index=Number(issue.path.slice(f.path.length+1).split('.')[0])
 return recentArticleIndexes(pageFieldValue(bodies.value,f),ids).includes(index)
 }));if(block&&(!seriesPart.value||block.id!==active.value?.id))await selectBlock(block.id);const part=seriesPart.value&&issue.documentId==='data-kitchenSeries'&&sectionForSeriesField(issue.path);if(part)await chooseLocation(part.id);if(issue.documentId===headerId&&desktopCatalogueFields.includes(issue.path))await openCatalogueEditor();if(issue.documentId===headerId&&headerSeriesFields.includes(issue.path)){const query=headerSeriesEditorTarget({...route.query,field:issue.path,submenu:undefined},bodies.value[headerId]);if(query)await router.replace({query})}if(props.id==='knowledge'&&!active.value?.secondary&&isSystemCabinetDocument(issue.documentId)){const field=systemCabinetFields.value.find((f:any)=>f.documentId===issue.documentId&&(issue.path===f.path||issue.path.startsWith(f.path+'.')));await openSystemCabinet('knowledge:'+(field?.formGroup||'系統櫃材質重點'));if(issue.path.startsWith('articleSections.')){await nextTick();await nextTick();systemCabinetEditor.value?.openPath(issue.path)}}
 if(homeStoreField.value&&issue.documentId===HOME_STORES_ID&&issue.path.startsWith('stores.')){const store=bodies.value[HOME_STORES_ID]?.stores?.[Number(issue.path.split('.')[1])];if(store)selectStoreRegion(store.region)}
 if(regionField.value&&issue.documentId===regionField.value.documentId&&issue.path.startsWith('regionCities.'))selectStoreRegion(issue.path.split('.')[1])
 await nextTick();await nextTick();const input=formRoot.value?.querySelector<HTMLElement>('[aria-invalid=true]');for(let p=input?.parentElement;p;p=p.parentElement)if(p instanceof HTMLDetailsElement)p.open=true;input?.focus()}
function reload(){if(!dirty.value||window.confirm('重新載入會捨棄本頁尚未儲存的修改，確定繼續？'))void load()}

const previewOpen=ref(false),previewReady=ref(false),previewResult=ref<any>(null),previewError=ref(''),previewState=ref(''),mobile=ref(false),previewPath=ref(''),initialToken=ref(''),previewFrame=ref<HTMLIFrameElement>(),previewSize=ref({width:480,height:640})
let timer:ReturnType<typeof setTimeout>|undefined,previewTimer:ReturnType<typeof setTimeout>|undefined,sequence=0,needsReload=false,recovery=0,controller:AbortController|undefined,observer:ResizeObserver|undefined
const previewScale=computed(()=>Math.min(1,previewSize.value.width/(mobile.value?390:1440)))
const frameStyle=computed(()=>({width:(mobile.value?390:1440)+'px',height:previewSize.value.height/(previewScale.value||1)+'px',transform:`scale(${previewScale.value})`}))
const previewUrl=computed(()=>{const [path,anchor]=(previewPath.value||active.value?.href||pageData.value?.href||'/').split('#'),slide=props.id==='home'&&active.value?.id==='home:主視覺輪播'?`&cmsSlide=${workbench.selection.value?.index||0}`:'';return`${path}${path.includes('?')?'&':'?'}cmsPreview=page:${encodeURIComponent(props.id)}&cmsDraft=${encodeURIComponent(initialToken.value)}${slide}${anchor?'#'+anchor:''}`})
const choices=computed(()=>docs.value.flatMap(d=>{
 const b=bodies.value[d.id],items=d.id==='data-kitchenSeries'?b?.KITCHEN_SERIES_PAGES:d.id==='data-storeCases'?b?.storeCases:['custom-cases','knowledge-articles','news-articles'].includes(d.id)?b?.items:[]
 return(items||[]).filter((i:any)=>i.enabled!==false&&(!pageData.value?.category||i.summary?.category===pageData.value.category)).map((i:any)=>({label:i.summary?.title||i.title||i.name||i.slug,path:seriesLocation(itemWebsitePath(d.id,i)||'')}))
}))
const locationHref=computed(()=>{
 if(productField.value){
  if(focusedDocument.value===productDoc&&positionBlock.value?.fieldLocation&&productField.value.area==='story')return positionBlock.value.fieldLocation.href
  return productPreview(productBrand.value,productField.value,productLevels.value?.detail,productPage.value)
 }
 const selected=positionSelection.value,item=selected?.value
 if(positionBlock.value?.kind==='products')return item?.enabled===false?positionBlock.value.href:selected?.href||positionBlock.value.href
 if(item?.enabled===false||item?.available===false)return pageData.value?.href||'/';return seriesLocation(positionBlock.value?.previewPage||(props.id==='home'?'':selected?.href||itemWebsitePath(selected?.documentId,item))||positionBlock.value?.href||pageData.value?.href||'/')})
provide('cms-live-position-preview',{editorApi,pageId:computed(()=>props.id),documents:computed(()=>docs.value.map(d=>({id:d.id,revision:d.revision,body:bodies.value[d.id]}))),href:locationHref,enabled:computed(()=>!previewOpen.value),slide:computed(()=>props.id==='home'&&active.value?.id==='home:主視覺輪播'?workbench.selection.value?.index||0:undefined)})
const publicLocation=computed(()=>{
 if(productField.value)return productLevels.value?.published&&activeDocs.value.every(d=>d.publishedBody)?locationHref.value:''
 const selected=positionSelection.value
 if(caseManagement.value&&selected?.source&&selected.href)return selected.href
 if(newsArticleList.value&&!workbench.editing.value){
  const listId=franchiseNews.value?franchiseMarqueeDocument:props.id==='news-latest'?'view-pages-news-latest-index':'view-pages-news-index'
  return docs.value.find(d=>d.id===listId)?.publishedBody?(franchiseNews.value?positionBlock.value?.previewPage||positionBlock.value?.href:positionBlock.value?.href):''
 }
 if(props.id!=='home'&&selected&&(itemWebsitePath(selected.documentId,selected.value)||selected.href)){
  const published=itemPublication(docs.value.find(d=>d.id===selected.documentId),selected.path,selected.value,selected.index)
  return published.visible?seriesLocation(positionBlock.value?.previewPage&&(focusedLink.value||knowledgeArticles.value||props.id===storeCasesPageId)?positionBlock.value.previewPage:itemWebsitePath(selected.documentId,published.item)||selected.href||'/'):''
 }
 return activeDocs.value.length&&activeDocs.value.every(d=>d.publishedBody)?positionBlock.value?.previewPage||positionBlock.value?.href||pageData.value?.href||'/':''
})
watch(previewFrame,frame=>{observer?.disconnect();if(frame?.parentElement){observer=new ResizeObserver(([entry])=>{if(entry)previewSize.value={width:entry.contentRect.width,height:entry.contentRect.height}});observer.observe(frame.parentElement)}},{flush:'post'})
function failPreview(reason:string){clearTimeout(previewTimer);previewReady.value=false;needsReload=true;previewError.value=reason;previewState.value='目前輸入尚未套用，可重試或返回修改'}
function sendPreview(){if(!previewOpen.value||!previewReady.value||!previewResult.value||needsReload)return;previewState.value='正在更新效果…';previewFrame.value?.contentWindow?.postMessage(JSON.parse(JSON.stringify({type:'sakura:preview',documents:previewResult.value.documents,previewToken:previewResult.value.previewToken})),location.origin);clearTimeout(previewTimer);previewTimer=setTimeout(()=>failPreview('官網預覽沒有回應，請重新載入；目前輸入仍保留。'),20000)}
function receive(event:MessageEvent){if(!previewOpen.value||event.origin!==location.origin||event.source!==previewFrame.value?.contentWindow)return
 if(event.data?.type==='sakura:ready'){previewReady.value=true;if(previewResult.value?.documents.length!==docs.value.length||!previewResult.value.documents.every((d:any)=>JSON.stringify(d.body)===JSON.stringify(bodies.value[d.id])))return;needsReload=false;sendPreview()}
 if(event.data?.type==='sakura:applied'&&!needsReload&&event.data.previewToken===previewResult.value?.previewToken){clearTimeout(previewTimer);previewState.value='目前輸入的效果・尚未更新官網';previewError.value='';recovery=0}
 if(event.data?.type==='sakura:preview-error'&&!needsReload){failPreview(event.data.message||'預覽載入失敗。');if(event.data.statusCode===404&&event.data.previewExpired&&recovery<1){recovery++;void reloadPreview(false)}}
}
async function checkPreview(show=previewOpen.value){
 if(!docs.value.length)return
 controller?.abort();controller=new AbortController();const n=++sequence,snapshot=JSON.stringify(payload('preview'));if(show)previewState.value='正在準備目前輸入…'
 try{const r=await api(editorApi,{method:'POST',body:payload('preview'),timeout:20000,retry:0,signal:controller.signal});if(n!==sequence||snapshot!==JSON.stringify(payload('preview')))return;if(!Array.isArray(r?.documents)||typeof r?.previewToken!=='string')throw Error('官網效果未收到完整回應，請確認連線後重試；目前輸入仍保留。');fieldErrors.value=[];if(show&&previewOpen.value){previewResult.value=r;previewError.value='';if(!initialToken.value||needsReload||!previewReady.value){needsReload=false;previewReady.value=false;initialToken.value=r.previewToken;previewState.value='正在載入官網畫面…';clearTimeout(previewTimer);previewTimer=setTimeout(()=>failPreview('官網畫面載入超過 20 秒，請重試；你仍可繼續修改。'),20000)}else sendPreview()}return r}catch(e:any){if(n!==sequence)return;fieldErrors.value=e.data?.data?.fieldErrors||[];if(show)failPreview(message(e));else error.value=message(e);await focusError()}
}
function showPreview(){mobile.value=window.innerWidth<768;previewOpen.value=true;void checkPreview(true);nextTick(()=>document.querySelector<HTMLElement>('.cms-effect-panel')?.scrollIntoView({block:'nearest'}))}
function closePreview(){previewOpen.value=false;sequence++;controller?.abort();clearTimeout(timer);clearTimeout(previewTimer);observer?.disconnect();previewReady.value=false;previewResult.value=null;initialToken.value='';previewError.value='';nextTick(()=>document.querySelector<HTMLElement>('.cms-savebar .cms-preview-button')?.focus())}
async function reloadPreview(manual=true){if(manual)recovery=0;needsReload=true;previewReady.value=false;await checkPreview(true)}
watch(bodies,()=>{if(!previewOpen.value)return;clearTimeout(timer);timer=setTimeout(()=>void checkPreview(true),400)},{deep:true})
watch(previewPath,()=>{if(previewResult.value){needsReload=true;void checkPreview(true)}})

const confirming=ref(false),confirmMode=ref('publish'),confirmation=ref<any>(),validating=ref(false)
async function save(action='save'){
 if(busy.value)return;busy.value=true;error.value='';notice.value=''
 try{
 if(action==='publish'&&reviewedInput.value!==JSON.stringify(payload('review')))throw Error('輸入已改變，請重新確認發布內容。')
 const request=action==='publish'?{...payload(action),selected:selectedChanges.value}:payload(action)
 const r=await api(editorApi,{method:'POST',body:request,timeout:20000,retry:0});if(!Array.isArray(r?.documents)||r.documents.length!==docs.value.length||new Set(r.documents.map((d:any)=>d.id)).size!==docs.value.length||r.documents.some((d:any)=>!docs.value.some(x=>x.id===d.id)||!Number.isSafeInteger(d.revision)||!d.body||typeof d.body!=='object'||Array.isArray(d.body)))throw Error('伺服器未回傳完整儲存結果，請確認連線後重試；目前輸入仍保留。');for(const d of r.documents){bodies.value[d.id]=d.body;const saved=docs.value.find(x=>x.id===d.id);Object.assign(saved,d);if(action==='unpublish'&&!d.publishedId)saved.publishedBody=null}baseline.value=JSON.parse(JSON.stringify(bodies.value));for(const [scope,state]of Object.entries(workbench.rows.value)){const [id,...parts]=scope.split(':');const rows=valueAt(baseline.value[id],parts.join(':'))||[];state.saved=Object.fromEntries(state.order.map((key:string,i:number)=>[key,JSON.parse(JSON.stringify(rows[i]??null))]))}confirming.value=false;fieldErrors.value=[];notice.value=action==='publish'?'官網已更新。':action==='unpublish'?'本頁已下架，無需再按「重新上架」。':pending.value?'本頁修改已儲存，官網尚未更新。':'本頁內容已儲存，與官網相同。';await refreshNuxtData(['cms-pages','cms-workspaces','cms-documents','cms-overview']);return true}catch(e:any){confirming.value=false;error.value=message(e);fieldErrors.value=e.data?.data?.fieldErrors||[];await focusError();return false}finally{busy.value=false}
}
async function requestSave(){
 if(!shared.value.length||changeDetails.value.every((c:{documentId:string;path:string})=>c.documentId===productDoc&&(c.path.includes('.categoryHeadings.')||c.path.includes('.productDetails.'))))return save()
 confirmMode.value='save';confirmation.value={current:changeDetails.value,saved:[],impacts:shared.value};confirming.value=true
}
const selectedChanges=ref<string[]>([])
const repost=computed(()=>reviewingRepost(withdrawal.value,docs.value,confirmation.value,selectedChanges.value))
const confirmationImpacts=computed(()=>{
 if(confirmMode.value!=='publish')return confirmation.value?.impacts||[]
 if(!confirmation.value?.selectSaved)return changeImpacts(changeDetails.value,impactContext.value)
 return changeImpacts(confirmation.value.options.filter((option:any)=>selectedChanges.value.includes(option.key)).flatMap((option:any)=>option.changes),impactContext.value)
})
const reviewedInput=ref('')
const publicationReport=ref<any>(),reportError=ref(''),retryReport=ref(0)
const needsReport=computed(()=>confirming.value&&confirmMode.value==='publish'&&(!confirmation.value?.selectSaved||selectedChanges.value.length>0))
watch([needsReport,()=>JSON.stringify(selectedChanges.value),retryReport],([active],_,cleanup)=>{
 publicationReport.value=undefined
 reportError.value=''
 if(!active)return
 const controller=new AbortController()
 const timer=setTimeout(async()=>{
  try{
   const request={...JSON.parse(reviewedInput.value),selected:selectedChanges.value,publicationPreview:true}
   const result=await api(editorApi,{method:'POST',body:request,signal:controller.signal,timeout:20000,retry:0})
   if(!Array.isArray(result?.summary)||result.summary.length&&!result.previewToken)throw Error('伺服器未回傳完整發布範圍，請重試。')
   if(!controller.signal.aborted)publicationReport.value=result
  }catch(e:any){if(!controller.signal.aborted)reportError.value=message(e)}
 },180)
 cleanup(()=>{clearTimeout(timer);controller.abort()})
},{flush:'sync'})
async function confirmPublish(){
 if(busy.value||validating.value)return
 error.value=''
 selectedChanges.value=[]
 validating.value=true;confirmMode.value='publish'
 try{
  const snapshot=JSON.stringify(payload('review'))
  const review=await api(editorApi,{method:'POST',body:payload('review'),timeout:20000,retry:0})
  if(snapshot!==JSON.stringify(payload('review')))throw Error('輸入已改變，請重新確認發布內容。')
  reviewedInput.value=snapshot
  confirmation.value=review
  confirming.value=true
 }catch(e:any){
  error.value=message(e)
  fieldErrors.value=e.data?.data?.fieldErrors||[]
  await focusError()
 }finally{validating.value=false}
}
function unpublish(){
 confirmMode.value='unpublish'
 confirmation.value={impacts:changeImpacts(unpublishDocuments.value.map(d=>({documentId:d.id,path:''})),impactContext.value)}
 confirming.value=true
}
function beforeUnload(e:BeforeUnloadEvent){if(dirty.value){e.preventDefault();e.returnValue=''}}
watch(()=>props.id,load,{immediate:true})
onMounted(()=>{window.addEventListener('beforeunload',beforeUnload);window.addEventListener('message',receive)})
onBeforeUnmount(()=>{sequence++;controller?.abort();observer?.disconnect();clearTimeout(timer);clearTimeout(previewTimer);window.removeEventListener('beforeunload',beforeUnload);window.removeEventListener('message',receive)})
onBeforeRouteLeave(()=>!dirty.value||window.confirm('本頁還有尚未儲存的修改，確定離開？'))
onBeforeRouteUpdate((to,from)=>to.query.sitePage===from.query.sitePage||!dirty.value||window.confirm('本頁還有尚未儲存的修改，確定離開？'))
</script>
<template><section ref="formRoot" class="cms-page-editor cms-work-editor cms-workbench cms-position-workbench" :class="{'cms-is-editing':!!workbench.editing.value,'cms-article-editing':longArticleEditing,'cms-inspiration-workbench':id==='inspiration','cms-home-workbench':id==='home'}" :aria-busy="busy" @focusin="trackField">
 <header class="cms-page-editor-heading"><div class="cms-title-group"><NuxtLink :to="returnLink" class="cms-editor-breadcrumb">{{ id===storeCasesPageId&&route.query.returnToCases==='1'?'← 返回案例管理':'← 返回' }}</NuxtLink><h1>{{ title }}<span>｜{{ id==='inspiration'?(active?.displayName||active?.name):'內容管理' }}</span></h1></div><AdminContentSearch /><a v-if="publicLocation" :href="publicLocation" target="_blank" rel="noopener noreferrer" class="cms-button">查看官網 ↗</a><button v-else type="button" class="cms-button" @click="preparePreview">預覽草稿</button></header>
 <p v-if="error" class="cms-error" role="alert">{{ error }} <button type="button" class="cms-button" @click="reload">查看最新內容</button></p><p v-if="notice" class="cms-notice" role="status">{{ notice }}</p><p v-if="!pageData&&!error" class="cms-empty" role="status">正在載入頁面內容…</p>
 <template v-if="pageData">
 <button type="button" class="cms-button cms-location-toggle" :aria-expanded="locationOpen" @click="locationOpen=true"><span>選擇區塊：{{ seriesPart?.name||active?.displayName||active?.name }} ▾</span><span v-if="modified.some(m=>m.id===currentLocation)" class="cms-block-unsaved">未儲存</span></button>
 <div class="cms-page-edit-layout">
  <nav class="cms-block-nav cms-panel" aria-label="官網區塊"><h2>選擇{{ title==='首頁'?'首頁':'官網' }}區塊</h2><button v-for="b in navigationBlocks.filter(b=>!('secondary' in b&&b.secondary))" :key="b.id" type="button" :aria-current="currentLocation===b.id?'location':undefined" @click="chooseLocation(b.id)"><AdminThumbnail :src="blockPicture(b)" :alt="b.name+'區塊縮圖'" /><span><strong>{{ b.displayName||b.name }}</strong><small>{{ b.hint }}</small><span v-if="modified.some(m=>m.id===b.id)" class="cms-block-unsaved">未儲存</span></span></button><details v-if="blocks.some(b=>b.secondary)"><summary>其他設定</summary><button v-for="b in blocks.filter(b=>b.secondary)" :key="b.id" type="button" @click="selectBlock(b.id)"><AdminThumbnail :src="blockPicture(b)" :alt="b.name+'區塊縮圖'" /><span>{{ b.displayName||b.name }}<span v-if="modified.some(m=>m.id===b.id)" class="cms-block-unsaved">未儲存</span></span></button></details></nav>
  <div class="cms-page-form cms-panel">
   <div class="cms-block-heading"><div><h2 class="cms-block-title" tabindex="-1">{{ seriesPart?.name||active?.editorTitle||active?.displayName||active?.name }}</h2></div><button type="button" class="cms-button cms-position-toggle" data-cms-keep-field @click="positionOpen=true">看位置</button></div>
   <button v-if="productField?.area==='detail'&&id!=='products-shared'" class="cms-button" type="button" @click="selectBlock(id+':商品清單')">前往同步商品清單編輯個別商品 →</button>
   <section v-if="guidance&&!detailId" class="cms-hero-guidance cms-case-scope" :class="{'cms-product-source':active.kind==='products'}" :aria-label="active.kind==='products'?'商品資料來源':'共用欄位使用範圍'">
    <strong v-if="active.kind==='products'">外部系統同步 <span class="cms-count">{{ pageFieldValue(bodies,active.fields[0])?.length??0 }}</span> · 來源資料唯讀</strong>
    <p>{{ guidance[0] }}</p>
    <p v-if="id==='inspiration'">官網目前使用 {{ pageData.positionPresentation?.bookingUrl }}</p>
    <p v-if="active.kind==='franchise-support'">{{ bodies['view-pages-franchising-intro']?.copy?.supportDestination?'已自訂':'沿用共用申請連結' }} · {{ bodies['view-pages-franchising-intro']?.copy?.supportDestination||bodies['data-franchise']?.FRANCHISE_FORM_URL }}</p>
    <NuxtLink v-if="guidance[1]" :to="pageEditorLink(guidance[1],route.query,guidance[1]+':'+guidance[2])" class="cms-button">{{ guidance[3]||'前往共用設定' }} →</NuxtLink>
   </section>
   <div v-if="id==='products-shared'&&productField?.area!=='list'" class="cms-field">
    <label>預覽品牌
     <select v-model="sampleBrand"><option v-for="(name,key) in productNames" :key="key" :value="key" :disabled="pageData.positionPresentation?.productLevels?.[key]?.published===false">{{ name }}{{ pageData.positionPresentation?.productLevels?.[key]?.published===false?'（已下架）':'' }}</option></select>
    </label>
    <p class="cms-field-help">只切換右側預覽。發布後各品牌會沿用共用值，已自訂的欄位會保留。</p>
   </div>
   <div v-if="productSteps.length&&productField?.area!=='list'" class="cms-field">
    <label v-for="(step,index) in productSteps" :key="step.parent">{{ ['預覽頁面','子分類或系列','下一層系列'][index]||'下一層' }}
     <select :value="step.value" @change="changeProductPage">
      <option v-if="step.parent" :value="step.parent">停在上一層</option>
      <option v-for="page in step.options" :key="page.path" :value="page.path">{{ page.label }}</option>
     </select>
    </label>
    <p class="cms-field-help">只切換預覽，修改共用內容會套用到使用該欄位的頁面。</p>
   </div>
   <p v-if="productField&&['detail','related'].includes(productField.area)&&!productLevels?.detail" class="cms-field-help" role="status">目前沒有可預覽的商品，先顯示全部商品頁。</p>
   <p v-else-if="productField?.area==='related'&&!productLevels?.related" class="cms-field-help" role="status">目前沒有同系列的其他商品，官網不會顯示相關商品。</p>
   <div v-if="homeStoreField" class="cms-form">
    <AdminCopyLink label="錨點網址" path="/#contact" />
    <p class="cms-field-help">複製後可貼到文章連結。這裡的門市與區域篩選和「案例門市」分開管理。</p>
   </div>
   <p v-else-if="id==='stores' && active?.name==='區域與縣市'" class="cms-field-help">此處只設定案例門市篩選，首頁全台門市據點另行管理。</p>
   <section v-if="active?.heroEditing" class="cms-hero-guidance cms-case-scope" aria-label="主視覺圖片編輯說明">
    <p>{{ active.heroEditing.description }}</p>
    <p><strong>{{ active.heroEditing.mode==='shared'?'更換共用圖片會影響：':'圖片使用範圍：' }}</strong>{{ active.heroEditing.scope }}</p>
    <NuxtLink v-if="heroImageEditor" :to="heroImageEditor" class="cms-button">前往更換共用背景圖片 →</NuxtLink>
   </section>
   <div v-if="active?.id==='franchise:加盟資料下載入口'" class="cms-download-editor-link">
    <button type="button" class="cms-button" :disabled="busy" data-cms-keep-field @click="selectBlock('franchise:了解加盟資訊')">返回「了解加盟資訊」</button>
    <p class="cms-field-help">這裡編輯加盟介紹上的入口。下載頁的大圖、主標題和按鈕請到下載頁編輯。</p>
    <NuxtLink :to="pageEditorLink('franchise-download',route.query)" class="cms-button">編輯「加盟資料下載」頁 →</NuxtLink>
   </div>
   <p v-if="active?.secondary&&active.name==='顯示與搜尋設定'" class="cms-field-help">搜尋標題與摘要為選填，留空沿用官網原本內容。顯示設定會控制對應頁面或區塊是否出現在官網。</p>
   <p v-if="caseManagement" class="cms-case-scope">這裡管理「設計靈感」的案例清單。先選來源，再選案例查看右側位置。</p>
   <p v-if="franchiseNews" class="cms-case-scope">按「編輯文章」修改標題、封面、摘要或內文。更新後，「優惠消息」也會使用修改後的文章。</p>
   <section v-if="newsCategoryList" class="cms-activity-list-guide">
    <p class="cms-field-help">這裡查看官網列表及列表設定。文章封面、標題、日期與內文請到「{{ newsManagerTitle }}」編輯。</p>
    <button type="button" class="cms-button" @click="selectBlock(props.id+':'+newsManagerTitle)">前往{{ newsManagerTitle }}</button>
   </section>
   <fieldset v-if="homeOneSettings.length" :disabled="busy" class="cms-edit-form cms-home-one-images">
    <legend>區塊圖片</legend>
    <AdminFields v-for="f in homeOneSettings" :key="f.path" :model-value="pageFieldValue(bodies,f)" :schema="f.schema" :document-id="f.documentId" :path="f.path" @update:model-value="update(f,$event)" />
    <p class="cms-field-help">三項服務共用一張合圖。下方可逐筆修改標題與說明。</p>
   </fieldset>
   <fieldset v-if="franchiseCatalogue" :disabled="busy" class="cms-edit-form cms-download-file-settings" data-position-group="franchise-pdf-actions">
    <AdminFields v-for="f in commonFields" :key="f.path" :model-value="pageFieldValue(bodies,f)" :schema="f.schema" :label="f.path" :document-id="f.documentId" :path="f.path" @update:model-value="update(f,$event)" />
    <p class="cms-field-help">「線上預覽」與「下載 PDF」共用此檔案。下方圖片顯示在官網頁面中。</p>
   </fieldset>
   <fieldset v-if="privacyTerms" :disabled="busy" class="cms-edit-form cms-privacy-terms-settings"><AdminFields v-for="field in commonFields.filter(field=>field.path==='copy.text2')" :key="field.path" :model-value="pageFieldValue(bodies,field)" :schema="field.schema" :document-id="field.documentId" :path="field.path" @update:model-value="update(field,$event)" /></fieldset>
   <fieldset v-if="newsOverviewSettings" :disabled="busy" class="cms-edit-form cms-news-category-title-settings">
    <AdminFields v-for="f in commonFields" :key="f.documentId+':'+f.path" :model-value="pageFieldValue(bodies,f)" :schema="f.schema" :label="f.path" :document-id="f.documentId" :path="f.path" @update:model-value="update(f,$event)" />
   </fieldset>
   <fieldset v-if="active?.kind==='builders-brand-intro'" :disabled="busy" class="cms-edit-form cms-collection-fields">
    <AdminItems v-for="f in collections" :key="f.documentId+':'+f.path" :model-value="pageFieldValue(bodies,f)" :schema="f.schema" :document-id="f.documentId" :path="f.path" @update:model-value="update(f,$event)" />
   </fieldset>
   <section v-if="franchiseSupportCommon" class="cms-common-settings cms-support-button-settings" data-position-group="franchise-support-action">
    <h3>加盟申請按鈕</h3>
    <fieldset :disabled="busy" class="cms-edit-form cms-franchise-support-settings">
     <AdminFields v-for="f in commonFields.filter(f=>['copy.text46','copy.supportDestination'].includes(f.path))" :key="f.documentId+':'+f.path" :model-value="pageFieldValue(bodies,f)" :schema="f.schema" :document-id="f.documentId" :path="f.path" @update:model-value="update(f,$event)" />
    </fieldset>
   </section>
   <fieldset v-if="franchiseSupportCommon" :disabled="busy" class="cms-edit-form cms-support-background-settings">
    <AdminFields v-for="f in commonFields.filter(f=>!['copy.text46','copy.supportDestination'].includes(f.path))" :key="f.documentId+':'+f.path" :model-value="pageFieldValue(bodies,f)" :schema="f.schema" :document-id="f.documentId" :path="f.path" @update:model-value="update(f,$event)" />
   </fieldset>
   <section v-if="defaultListCommon&&active?.id==='home:主視覺輪播'" class="cms-common-settings cms-shared-settings">
    <h3>{{ active?.sharedSettingsTitle||'本區塊共用設定' }}</h3>
    <fieldset v-for="group in partnerSettings" :key="group.title" :disabled="busy" class="cms-edit-form">
     <legend>{{ group.title }}</legend>
     <AdminFields v-for="f in group.fields" :key="f.documentId+':'+f.path" :model-value="pageFieldValue(bodies,f)" :schema="f.schema" :document-id="f.documentId" :path="f.path" @update:model-value="update(f,$event)" />
    </fieldset>
    <fieldset v-if="!partnerSettings.length" :disabled="busy" class="cms-edit-form" :class="{'cms-franchise-support-settings':active?.kind==='franchise-support'}">
     <div v-for="f in commonFields" :key="f.documentId+':'+f.path" class="cms-block-field" :class="{'cms-block-field-long':active?.kind==='franchise-support'&&f.schema.format==='media'}">
      <AdminFields :model-value="pageFieldValue(bodies,f)" :schema="f.schema" :label="f.path.split('.').at(-1)" :document-id="f.documentId" :path="f.path" @update:model-value="update(f,$event)" />
     </div>
    </fieldset>
   </section>
   <fieldset v-if="active?.kind!=='builders-brand-intro'" :disabled="busy" class="cms-edit-form cms-collection-fields"><template v-for="f in collections" :key="f.documentId+':'+f.path+(newsRecent?':recent':'')"><div v-if="active.kind==='products'" class="cms-block-field cms-block-field-long">
    <AdminItems v-show="!detailId" :model-value="pageFieldValue(bodies,f)" :schema="f.schema" :document-id="f.documentId" :path="f.path" editable-details @edit-detail="openDetail" />
    <AdminProductDetails v-if="detailId" :key="productBrand+detailId" :brand="productBrand as keyof typeof productNames" :id="detailId"
     :values="bodies[productDoc].PRODUCT_BRANDS[productBrand].productDetails" :baseline="baseline[productDoc].PRODUCT_BRANDS[productBrand].productDetails"
     :busy="busy" :save-draft="save" @edit="update" @close="detailId=''" />
   </div><div v-else-if="f.documentId===headerId&&f.path==='leftNav'" class="cms-block-field">
    <AdminItems :model-value="pageFieldValue(bodies,f)" :schema="f.schema" :document-id="f.documentId" :path="f.path" :has-related-changes="catalogueChanged" @update:model-value="update(f,$event)" @cancel-related="restoreCatalogue">
     <template #item-settings="{row}"><fieldset v-if="usesDesktopCatalogue(row.value)&&catalogueFields.length" class="cms-fields">
      <legend>型錄按鈕</legend>
      <AdminFields v-for="field in catalogueFields" :key="field.path" :model-value="pageFieldValue(bodies,field)" :schema="field.schema" :document-id="field.documentId" :path="field.path" @update:model-value="update(field,$event)" />
     </fieldset></template>
    </AdminItems>
   </div><div v-else-if="hardwareTitleField&&f.path==='PRODUCT_CATALOGUES'" class="cms-block-field">
    <AdminItems :model-value="pageFieldValue(bodies,f)" :schema="f.schema" :document-id="f.documentId" :path="f.path" :display-name="catalogueDisplayName" :has-related-changes="row=>row.id==='kitchenware-2026'&&valueAt(bodies[hardwareTitleField.documentId],hardwareTitleField.path)!==valueAt(baseline[hardwareTitleField.documentId],hardwareTitleField.path)" @update:model-value="update(f,$event)" @cancel-related="restoreHardwareTitle">
     <template #editor="{row}">
      <AdminFields v-if="row.value.id==='kitchenware-2026'" :model-value="pageFieldValue(bodies,hardwareTitleField)" :schema="hardwareTitleField.schema" :document-id="hardwareTitleField.documentId" :path="hardwareTitleField.path" @update:model-value="update(hardwareTitleField,$event)" />
      <AdminFields :model-value="row.value" :schema="productCatalogueItemSchema(f.schema.item,row.value.id)" :document-id="f.documentId" :path="f.path+'.'+row.index" @update:model-value="editCatalogueItem(f,row.index,$event)" />
     </template>
    </AdminItems>
   </div><div v-else-if="seriesPart&&f.path==='KITCHEN_SERIES_PAGES'" class="cms-block-field">
    <AdminItems :model-value="pageFieldValue(bodies,f)" :schema="f.schema" :document-id="f.documentId" :path="f.path" :series-part="seriesPart.id" @update:model-value="update(f,$event)" />
   </div><div v-else-if="knowledgeArticles&&f.documentId==='knowledge-articles'" class="cms-block-field">
    <AdminItems :model-value="pageFieldValue(bodies,f)" :schema="f.schema" :document-id="f.documentId" :path="f.path" :has-related-changes="knowledgeArticleChanged" @update:model-value="updateKnowledgeArticleItems($event)" @cancel-related="restoreKnowledgeArticle">
     <template #row-settings="{row}"><AdminKnowledgeArticleSelection :checked="knowledgeListSelected.has(row.value.id)" :title="row.value.summary.title" @update:checked="toggleKnowledgeArticle(row.value.id,$event)" /></template>
     <template #item-actions="{row}"><button v-if="row.value.slug==='systemcabinet'" type="button" class="cms-button" @click="focusSystemCabinet()">跳到文章內容</button></template>
     <template #article-content="{row}">
      <AdminSystemCabinetSections v-if="row.value.slug==='systemcabinet'&&systemCabinetSectionsField" :ref="setSystemCabinetEditor" :body="bodies[systemCabinetDocument]" :schema="systemCabinetSectionsField.schema" :bodies="bodies" :groups="systemCabinetGroups" :open-group="knowledgeSection" @update:model-value="updateSystemCabinetSections" @update:field="update" @section-focus="selectSystemCabinetSection" />
      <AdminFields v-else :model-value="row.value.detail.sections" :schema="{...f.schema.item.fields.detail.fields.sections,label:'文章內文',newItemLabel:'段落'}" :document-id="f.documentId" :path="`${f.path}.${row.index}.detail.sections`" @update:model-value="update(f,pageFieldValue(bodies,f).map((item:any,index:number)=>index===row.index?{...item,detail:{...item.detail,sections:$event}}:item))" />
     </template>
     <template #item-settings="{row}">
      <AdminKnowledgeArticleSelection :checked="knowledgeListSelected.has(row.value.id)" :title="row.value.summary.title" @update:checked="toggleKnowledgeArticle(row.value.id,$event)" />
      <p class="cms-field-help">勾選只控制列表頁露出；文章須啟用並更新官網後才會顯示。主打與順序請至「廚房裝修指南列表頁」設定。</p>
      <details v-if="row.value.slug==='systemcabinet'" class="cms-secondary" data-position-group="系統櫃文章返回按鈕" :open="knowledgeSection==='系統櫃文章返回按鈕'">
       <summary>文章上方的返回連結</summary>
       <AdminFields v-for="field in systemCabinetGroups.find(group=>group.key==='系統櫃文章返回按鈕')?.fields||[]" :key="field.path" :model-value="pageFieldValue(bodies,field)" :schema="field.schema" :document-id="field.documentId" :path="field.path" @update:model-value="update(field,$event)" />
      </details>
     </template>
    </AdminItems>
   </div><div v-else-if="caseManagement&&f.documentId==='custom-cases'" class="cms-block-field">
    <AdminItems :model-value="pageFieldValue(bodies,f)" :schema="f.schema" :document-id="f.documentId" :path="f.path" @update:model-value="update(f,$event)">
     <template #list="{rows,choose,add,reorder,publication}"><AdminCaseManager :library="pageData.positionPresentation?.caseLibrary||[]" :custom-rows="rows" :published-custom="publishedCustomCases" :choose="choose" :add="add" :reorder="reorder" :publication="publication" /></template>
    </AdminItems>
   </div><div v-else-if="active?.kind==='franchise-support'||franchiseFaq" class="cms-block-field" :data-cms-document="f.documentId" :data-cms-path="f.path">
    <AdminItems :model-value="pageFieldValue(bodies,f)" :schema="f.schema" :document-id="f.documentId" :path="f.path" :fallback-image="franchiseFaq?faqCover:franchiseSupportImage(bodies)" :display-limit="franchiseFaq?FRANCHISE_FAQ_DISPLAY_LIMIT:undefined" @update:model-value="update(f,$event)" />
   </div><div v-else-if="active?.kind==='builders-home-one'" class="cms-block-field">
    <AdminItems :model-value="pageFieldValue(bodies,f)" :schema="f.schema" :document-id="f.documentId" :path="f.path" :fallback-image="homeOneThumbnail" @update:model-value="update(f,$event)">
     <template #editor="{row}">
      <AdminFields :model-value="row.value.title" :schema="f.schema.item.fields.title" :document-id="f.documentId" :path="`services.${row.index}.title`" @update:model-value="updateHomeOneService(f,row.index,'title',$event)" />
      <AdminFields :model-value="row.value.copy.join('\n')" :schema="{...f.schema.item.fields.copy,type:'string',help:'每行顯示為一句服務說明。'}" :document-id="f.documentId" :path="`services.${row.index}.copy`" @update:model-value="updateHomeOneService(f,row.index,'copy',$event)" />
     </template>
    </AdminItems>
   </div><div v-else-if="active?.kind==='knowledge-list'&&f.documentId===knowledgeListDocument&&f.path===knowledgeListSelectionPath" class="cms-block-field">
    <AdminKnowledgeListArticles :model-value="pageFieldValue(bodies,f)" :articles="knowledgeListCandidates" :default-articles="knowledgeListDefaultArticles" :document-id="f.documentId" :path="f.path" :article-manager="pageEditorLink('knowledge',route.query,'knowledge:文章管理')" :article-editor="relatedArticleEditor" @update:model-value="updateKnowledgeListArticles" />
   </div><div v-else-if="f===homeStoreField" class="cms-block-field cms-home-store-manager">
    <div class="cms-field cms-region-picker"><label :for="regionLabelId">區域</label><select :id="regionLabelId" :value="storeRegion" @change="changeStoreRegion"><option v-for="region in regionNames" :key="region" :value="region">{{ region }}</option></select></div>
    <AdminItems :model-value="pageFieldValue(bodies,f)" :schema="homeStoreSchema" :document-id="f.documentId" :path="f.path" @update:model-value="update(f,$event)" />
   </div><div v-else class="cms-block-field"><AdminFields :model-value="pageFieldValue(bodies,f)" :schema="f.schema" :label="f.path.split('.').at(-1)" :document-id="f.documentId" :path="f.path" @update:model-value="update(f,$event)" /><fieldset v-if="privacyTerms&&f.path==='numbers'" :disabled="busy" class="cms-edit-form cms-privacy-terms-footer"><AdminFields v-for="field in commonFields.filter(field=>['copy.text3','copy.text4'].includes(field.path))" :key="field.path" :model-value="pageFieldValue(bodies,field)" :schema="field.schema" :document-id="field.documentId" :path="field.path" @update:model-value="update(field,$event)" /></fieldset></div></template></fieldset>
   <details v-if="homeListCommon||homeSingleCommon" :key="active?.id" class="cms-secondary" :class="{'cms-home-list-common-settings':homeListCommon,'cms-home-single-common-settings':homeSingleCommon,'cms-home-promise-common-settings':active?.id==='home:品牌承諾','cms-home-series-common-settings':active?.id==='home:品牌系列','cms-home-products-common-settings':active?.id==='home:廚房產品','cms-home-gallery-common-settings':active?.id==='home:設計案例','cms-home-stores-common-settings':active?.id==='home:全台門市據點'}">
    <summary>{{ active?.sharedSettingsTitle||'本區塊共用設定' }}</summary>
    <fieldset :disabled="busy" class="cms-edit-form">
     <div v-for="f in homeCommonFields" :key="f.documentId+':'+f.path" class="cms-block-field">
      <AdminFields v-if="homeStoreEnglishFirstParts.length===2&&f.documentId===HOME_STORES_ID&&f.path==='copy.englishTitleFirst'" class="cms-store-first-english-title" :model-value="homeStoreEnglishFirstTitle(bodies[HOME_STORES_ID]?.copy)" :schema="f.schema" :document-id="f.documentId" :path="f.path" :error-paths="['copy.englishTitleSecond']" @update:model-value="updateHomeStoreEnglishFirstTitle" />
      <AdminFields v-else :model-value="pageFieldValue(bodies,f)" :schema="f.schema" :label="f.path.split('.').at(-1)" :document-id="f.documentId" :path="f.path" @update:model-value="update(f,$event)" />
     </div>
    </fieldset>
   </details>
   <details :open="!!seriesPart" v-if="defaultListCommon&&active?.id!=='home:主視覺輪播'" :key="active?.id" class="cms-secondary cms-list-common-settings" :class="{'cms-news-recent-common-settings':newsRecent,'cms-knowledge-list-common-settings':active?.kind==='knowledge-list','cms-builders-grouped-common-settings':['builders-brand-intro','builders-strengths','builders-appointment'].includes(active?.kind)}" :data-position-group="newsRecent?'news-recent-common-settings':'list-common-settings'">
    <summary>{{ active?.sharedSettingsTitle||'本區塊共用設定' }}</summary>
    <fieldset v-for="group in partnerSettings" :key="group.title" :disabled="busy" class="cms-edit-form">
     <legend v-if="(!['builders-brand-intro','builders-strengths'].includes(active?.kind)||!['區塊標題','區塊介紹','即將推出卡片文字'].includes(group.title))&&(active?.kind!=='builders-appointment'||!['區塊標題','品牌館資訊與預約說明'].includes(group.title))">{{ group.title }}</legend>
     <AdminFields v-for="f in group.fields" :key="f.documentId+':'+f.path" :model-value="pageFieldValue(bodies,f)" :schema="f.schema" :document-id="f.documentId" :path="f.path" @update:model-value="update(f,$event)" />
    </fieldset>
    <fieldset v-if="!partnerSettings.length" :disabled="busy" class="cms-edit-form">
     <div v-for="f in listCommonFields" :key="f.documentId+':'+f.path" class="cms-block-field">
      <div v-if="f.titleLines" class="cms-field-node">
       <fieldset class="cms-fields" :aria-describedby="careTitleHelpId">
        <legend>區塊英文主標題</legend>
        <AdminFields v-for="line in f.titleLines" :key="line.path" :model-value="pageFieldValue(bodies,line)" :schema="line.schema" :document-id="line.documentId" :path="line.path" @update:model-value="update(line,$event)" />
       </fieldset>
       <p :id="careTitleHelpId" class="cms-field-help">四行文字會組成同一個標題，官網依畫面寬度自動換行。{{ f.schema.help }}</p>
      </div>
      <AdminFields v-else-if="active?.kind==='knowledge-list'&&f.documentId===knowledgeListDocument&&f.path==='copy.listEnglishTitle'" class="cms-knowledge-list-title-field" :model-value="knowledgeListEnglishTitle(bodies[knowledgeListDocument]?.copy)" :schema="{...f.schema,type:'string',singleLine:true}" :document-id="f.documentId" :path="f.path" :error-paths="['copy.listEnglishTitle.before','copy.listEnglishTitle.accent','copy.listEnglishTitle.after']" @update:model-value="updateKnowledgeListEnglishTitle" />
      <AdminFields v-else :model-value="pageFieldValue(bodies,f)" :schema="f.schema" :label="f.path.split('.').at(-1)" :document-id="f.documentId" :path="f.path" @update:model-value="update(f,$event)" />
     </div>
    </fieldset>
   </details>
   <details v-if="builderSeriesCommon&&commonFields.length" class="cms-secondary cms-builder-series-common-settings" data-position-group="builder-series-common-settings">
    <summary>{{ active?.sharedSettingsTitle||'本區塊共用設定' }}</summary>
    <fieldset v-for="group in partnerSettings" :key="group.title" :disabled="busy" class="cms-edit-form">
     <legend v-if="group.title!=='區塊介紹'&&!['區塊標題','預約按鈕'].includes(group.title)">{{ group.title }}</legend>
     <AdminFields v-for="f in group.fields" :key="f.documentId+':'+f.path" :model-value="pageFieldValue(bodies,f)" :schema="f.schema" :document-id="f.documentId" :path="f.path" @update:model-value="update(f,$event)" />
    </fieldset>
   </details>
   <details v-if="franchiseNews&&commonFields.length" class="cms-secondary cms-franchise-news-common-settings" data-position-group="franchise-news-common-settings">
    <summary>{{ active?.sharedSettingsTitle||'本區塊共用設定' }}</summary>
    <fieldset v-for="group in partnerSettings" :key="group.title" :disabled="busy" class="cms-edit-form">
     <legend v-if="group.title!=='查看更多按鈕'">{{ group.title }}</legend>
     <AdminFields v-for="f in group.fields" :key="f.documentId+':'+f.path" :model-value="pageFieldValue(bodies,f)" :schema="f.schema" :document-id="f.documentId" :path="f.path" @update:model-value="update(f,$event)" />
    </fieldset>
   </details>
   <details v-if="franchiseFaq&&commonFields.length" class="cms-secondary cms-faq-common-settings" data-position-group="faq-common-settings">
    <summary>{{ active?.sharedSettingsTitle||'本區塊共用設定' }}</summary>
    <fieldset v-for="group in partnerSettings" :key="group.title" :disabled="busy" class="cms-edit-form">
     <legend v-if="group.title!=='區塊標題'">{{ group.title }}</legend>
     <AdminFields v-for="f in group.fields" :key="f.documentId+':'+f.path" :model-value="pageFieldValue(bodies,f)" :schema="f.schema" :document-id="f.documentId" :path="f.path" @update:model-value="update(f,$event)" />
    </fieldset>
    <aside class="cms-download-editor-link" data-faq-download-shortcut>
     <button type="button" class="cms-button" :disabled="busy" data-cms-keep-field @click="selectBlock('franchise:加盟資料下載入口')">編輯加盟資料下載入口 →</button>
    </aside>
   </details>
   <details v-if="franchiseMarketingCommon&&commonFields.length" class="cms-secondary cms-marketing-common-settings" data-position-group="marketing-common-settings">
    <summary>{{ active?.sharedSettingsTitle||'本區塊共用設定' }}</summary>
    <fieldset v-for="group in partnerSettings" :key="group.title" :disabled="busy" class="cms-edit-form">
     <legend v-if="!['區塊標題','區塊介紹'].includes(group.title)">{{ group.title }}</legend>
     <AdminFields v-for="f in group.fields" :key="f.documentId+':'+f.path" :model-value="pageFieldValue(bodies,f)" :schema="f.schema" :document-id="f.documentId" :path="f.path" @update:model-value="update(f,$event)" />
    </fieldset>
   </details>
   <details v-if="franchiseAdvantagesCommon&&commonFields.length" class="cms-secondary cms-advantage-common-settings" data-position-group="advantage-common-settings">
    <summary>{{ active?.sharedSettingsTitle||'本區塊共用設定' }}</summary>
    <fieldset v-for="group in partnerSettings" :key="group.title" :disabled="busy" class="cms-edit-form">
     <legend v-if="!['區塊標題','區塊介紹','卡片編號文字'].includes(group.title)">{{ group.title }}</legend>
     <AdminFields v-for="f in group.fields" :key="f.documentId+':'+f.path" :model-value="pageFieldValue(bodies,f)" :schema="f.schema" :document-id="f.documentId" :path="f.path" @update:model-value="update(f,$event)" />
    </fieldset>
   </details>
   <details v-if="franchisePartnersCommon&&commonFields.length" class="cms-secondary cms-partner-common-settings" data-position-group="partner-common-settings">
    <summary>{{ active?.sharedSettingsTitle||'本區塊共用設定' }}</summary>
    <fieldset v-for="group in partnerSettings" :key="group.title" :disabled="busy" class="cms-edit-form">
     <legend v-if="group.title!=='區塊標題'">{{ group.title }}</legend>
     <AdminFields v-for="f in group.fields" :key="f.documentId+':'+f.path" :model-value="pageFieldValue(bodies,f)" :schema="f.schema" :document-id="f.documentId" :path="f.path" @update:model-value="update(f,$event)" />
    </fieldset>
   </details>
   <details v-if="seriesCatalogueCommon&&commonFields.length" class="cms-secondary cms-catalogue-common-settings" data-position-group="catalogue-common-settings">
    <summary>{{ active?.sharedSettingsTitle||'本區塊共用設定' }}</summary>
    <fieldset :disabled="busy" class="cms-edit-form">
     <AdminFields v-for="f in commonFields" :key="f.documentId+':'+f.path" :model-value="pageFieldValue(bodies,f)" :schema="f.schema" :document-id="f.documentId" :path="f.path" @update:model-value="update(f,$event)" />
    </fieldset>
   </details>
   <details v-if="serviceFlowCommon&&commonFields.length" class="cms-secondary cms-service-common-settings" data-position-group="service-common-settings">
    <summary>{{ active?.sharedSettingsTitle||'本區塊共用設定' }}</summary>
    <fieldset :disabled="busy" class="cms-edit-form">
     <AdminFields v-for="f in commonFields" :key="f.documentId+':'+f.path" :model-value="pageFieldValue(bodies,f)" :schema="f.schema" :document-id="f.documentId" :path="f.path" @update:model-value="update(f,$event)" />
    </fieldset>
   </details>
   <fieldset v-if="builderNoticeFields.length" :disabled="busy" class="cms-edit-form cms-builder-notice-settings" :data-position-group="builderCatalogueNoticeAnchor">
    <legend>型錄下方說明</legend>
    <p class="cms-field-help">這兩段文字會顯示在官網型錄卡片下方。</p>
    <AdminFields v-for="f in builderNoticeFields" :key="f.path" :model-value="pageFieldValue(bodies,f)" :schema="f.schema" :document-id="f.documentId" :path="f.path" @update:model-value="update(f,$event)" />
   </fieldset>
   <fieldset v-if="sharedInspiration||sharedKnowledge||sharedNews||sharedStoreCases" :disabled="busy" class="cms-edit-form">
    <NuxtLink v-if="sharedNews" class="cms-button" :to="pageEditorLink('news',route.query,'news:頁面共用設定')">編輯共用的總覽入口</NuxtLink>
    <NuxtLink v-if="sharedNews" class="cms-button" :to="pageEditorLink('news',route.query,'news:頁面共用設定')">編輯共用的消息分類標籤</NuxtLink>
    <fieldset v-for="group in sharedFormGroups" :key="group.key" :data-position-group="group.key" class="cms-inspiration-form-group" :class="{'cms-news-link-settings':sharedNews}">
     <legend>{{ group.title }}</legend>
     <AdminFields v-for="field in group.fields" :key="field.documentId+':'+field.path" :model-value="pageFieldValue(bodies,field)" :schema="field.schema" :document-id="field.documentId" :path="field.path" @update:model-value="update(field,$event)" />
    </fieldset>
    <section v-if="sharedKnowledge" class="cms-knowledge-related-shortcut">
     <h3>更多廚房知識按鈕</h3>
     <NuxtLink class="cms-button" :to="pageEditorLink('knowledge',route.query,knowledgeRelatedBlock)">編輯文章下方延伸閱讀</NuxtLink>
    </section>
   </fieldset>
   <fieldset v-else-if="regionField" :disabled="busy" class="cms-fields">
    <AdminFields v-for="f in commonFields.filter(field=>field!==regionField)" :key="f.documentId+':'+f.path" :model-value="pageFieldValue(bodies,f)" :schema="f.schema" :document-id="f.documentId" :path="f.path" @update:model-value="update(f,$event)" />
    <div class="cms-field">
     <label :for="regionLabelId">區域</label>
     <select :id="regionLabelId" :value="storeRegion" @change="changeStoreRegion"><option v-for="region in regionNames" :key="region" :value="region">{{ region }}</option></select>
    </div>
    <AdminFields :key="cityListPath" :model-value="pageFieldValue(bodies,regionField)?.[storeRegion]" :schema="regionField.schema.fields[storeRegion]" :document-id="regionField.documentId" :path="cityListPath" @update:model-value="update(regionField,{...pageFieldValue(bodies,regionField),[storeRegion]:$event})" />
   </fieldset>
   <template v-else-if="franchiseHeroSettings.length">
    <section v-for="group in franchiseHeroSettings" :key="group.id" class="cms-franchise-hero-settings" :data-position-group="group.id">
     <h3 v-if="group.title">{{ group.title }}</h3>
     <fieldset :disabled="busy" class="cms-edit-form">
      <AdminFields v-for="f in group.fields" :key="f.documentId+':'+f.path" :model-value="pageFieldValue(bodies,f)" :schema="f.path==='FRANCHISE_FORM_URL'?{...f.schema,inlineHelp:true}:f.schema" :document-id="f.documentId" :path="f.path" @update:model-value="update(f,$event)" />
     </fieldset>
    </section>
   </template>
   <AdminProductHeadings v-else-if="productField?.area==='list'" :shared="id==='products-shared'"
    :brand="productBrand" :levels="pageData.positionPresentation.productLevels" :page="productPage" :scope="productHeadingScope"
    :body="bodies[productDoc]" :baseline="baseline[productDoc]" :busy="busy" :save-draft="save"
    @scope="productHeadingScope=$event" @brand="sampleBrand=$event" @page="selectedProductPage=$event" @edit="update" />
   <template v-else-if="!collections.length&&!homeSingleCommon">
    <fieldset :disabled="busy" class="cms-edit-form" :class="{'cms-franchise-download-fields':brochureSettings.length,'cms-card-fields':active.id==='builder-series:品牌承諾導覽卡片'}">
     <legend v-if="mainSectionSettings&&!franchiseDownloadCommon">本區塊共用設定</legend>
     <template v-for="f in mainFields" :key="f.documentId+':'+f.path">
      <h3 v-if="franchiseDownloadCommon&&f.path==='copy.text10'" class="cms-franchise-file-info-title cms-block-field-long">檔案資訊</h3>
      <div class="cms-block-field" :class="{'cms-block-field-long':brochureSettings.length&&(f.schema.format==='media'||f.path==='copy.text9')}">
       <AdminFields v-if="active?.kind==='knowledge-list'&&f.documentId===knowledgeListDocument&&f.path==='copy.listEnglishTitle'" class="cms-knowledge-list-title-field" :model-value="knowledgeListEnglishTitle(bodies[knowledgeListDocument]?.copy)" :schema="{...f.schema,type:'string',singleLine:true}" :document-id="f.documentId" :path="f.path" :error-paths="['copy.listEnglishTitle.before','copy.listEnglishTitle.accent','copy.listEnglishTitle.after']" @update:model-value="updateKnowledgeListEnglishTitle" />
       <AdminFields v-else :model-value="pageFieldValue(bodies,f)" :schema="f.schema" :label="f.path.split('.').at(-1)" :document-id="f.documentId" :path="f.path" @update:model-value="update(f,$event)" />
      </div>
     </template>
    </fieldset>
    <section v-if="knowledgeRelated" class="cms-knowledge-related-articles">
     <h3>推薦文章</h3>
     <p class="cms-field-help">沿用「文章管理」的文章，依原有順序排除正在閱讀的文章後，顯示前兩篇。右側以「系統櫃專題」文章底部為例。</p>
     <p v-for="article in relatedArticles" :key="article.id"><NuxtLink class="cms-button" :to="relatedArticleEditor(article.id)">編輯推薦文章：{{ article.title }}</NuxtLink></p>
     <NuxtLink class="cms-button" :to="pageEditorLink('knowledge',route.query,'knowledge:文章管理')">前往文章管理</NuxtLink>
    </section>
    <section v-if="brochureSettings.length" class="cms-download-actions-settings">
     <h3>預覽與下載按鈕</h3>
     <p class="cms-field-help">更換 PDF 請到「加盟資料管理」。</p>
     <fieldset :disabled="busy" class="cms-edit-form cms-franchise-download-fields">
      <div v-for="f in brochureSettings" :key="f.path" class="cms-block-field"><AdminFields :model-value="pageFieldValue(bodies,f)" :schema="f.schema" :document-id="f.documentId" :path="f.path" @update:model-value="update(f,$event)" /></div>
     </fieldset>
    </section>
    <details v-for="group in downloadSettings" :key="active.id+group.name" class="cms-secondary" :open="legacyDownloadGroup?.name===group.name" :data-position-group="group.name">
     <summary>{{ group.name }}</summary>
     <fieldset :disabled="busy" class="cms-edit-form">
      <AdminFields v-for="f in group.fields" :key="f.path" :model-value="pageFieldValue(bodies,f)" :schema="f.schema" :document-id="f.documentId" :path="f.path" @update:model-value="update(f,$event)" />
     </fieldset>
    </details>
   </template>
   <p v-if="active?.help" class="cms-field-help cms-position-help">{{ active.help }}</p>
   <details v-for="group in settingGroups" :key="active.id+group.title" :open="!group.readingGroup&&!group.genericImageGroup&&!collections.length&&!commonFields.length" class="cms-secondary cms-purpose-settings" :data-position-group="group.formGroup">
    <summary>{{ group.title }}</summary>
    <p v-if="group.genericImageGroup" class="cms-field-help">{{ imageReadingHelp }}</p>
    <p v-else-if="group.readingGroup" class="cms-field-help">{{ auxiliarySettingsHelp(group.readingGroup) }}</p>
    <fieldset :disabled="busy" class="cms-edit-form"><div v-for="f in group.fields" :key="f.documentId+':'+f.path"><AdminFields :model-value="pageFieldValue(bodies,f)" :schema="f.schema" :document-id="f.documentId" :path="f.path" @update:model-value="update(f,$event)" /></div></fieldset>
   </details>
   <details class="cms-secondary"><summary>影響頁面（{{ impacts.length }}）</summary><ul v-if="impacts.length"><li v-for="i in impacts" :key="i.href+i.label"><a :href="i.href" target="_blank" rel="noopener noreferrer">{{ i.label }} ↗</a></li></ul><p v-else class="cms-field-help">這些設定目前沒有官網顯示位置。</p></details>
   <details v-if="session?.role==='admin'&&pageData?.unpublishIds?.length!==0" class="cms-secondary"><summary>其他操作</summary><button type="button" class="cms-button" :disabled="busy||dirty||!unpublishDocuments.length" @click="unpublish">暫停本頁內容</button></details>
  </div>
  <aside class="cms-inspector cms-panel" :class="{'is-editing':!!workbench.editing.value}" aria-label="位置示意與編輯"><AdminPositionPreview v-if="!workbench.editing.value" :block="positionBlock" :bodies="bodies" :selected="positionSelection" :page-title="title" :presentation="positionPresentation" :focused-field="focusedField" :link-target="focusedLink" :shared-target="sharedFocus" /><div id="cms-item-editor" /></aside>
 </div>
 <footer class="cms-savebar" aria-label="目前內容操作"><span class="cms-save-status" role="status"><strong v-if="withdrawal" class="cms-withdrawn">{{ withdrawal }}</strong><template v-if="dirty||!withdrawal">{{ status }}</template> <button v-if="dirty" type="button" class="cms-change-link" @click="changesOpen=true">查看修改</button></span><div class="cms-actions"><button type="button" class="cms-button cms-preview-button" :disabled="busy" @click="preparePreview">預覽效果</button><button type="button" class="cms-button" :class="{'cms-button-gold':dirty}" :disabled="busy||!dirty" @click="requestSave">{{ busy?'處理中…':'儲存草稿' }}</button><button v-if="session?.role==='admin'" type="button" class="cms-button cms-button-gold" :disabled="busy||validating||(!dirty&&!pending&&!withdrawal)" @click="confirmPublish">{{ validating?'正在確認…':withdrawal?'重新上架':'更新官網' }}</button></div></footer>
 <AdminDialog :open="changesOpen" title="本頁尚未儲存的修改" wide @close="changesOpen=false"><AdminChangeList :changes="changeDetails" /><p v-if="!dirty" role="status">目前沒有尚未儲存的修改。</p></AdminDialog>
 </template>
 <AdminDialog :open="positionOpen" title="官網位置示意" @close="positionOpen=false"><AdminPositionPreview :block="positionBlock" :bodies="bodies" :selected="positionSelection" :page-title="title" :presentation="positionPresentation" :focused-field="focusedField" :link-target="focusedLink" :shared-target="sharedFocus" /></AdminDialog>
 <AdminDialog :open="previewOpen" title="預覽效果" wide class="cms-live-preview" @close="closePreview"><aside v-if="previewOpen" class="cms-effect-panel" aria-label="官網效果"><div class="cms-effect-toolbar"><strong>完整官網效果</strong><button type="button" class="cms-button" @click="mobile=!mobile">{{ mobile?'看桌機':'看手機' }}</button><button type="button" class="cms-button" @click="reloadPreview()">重試</button><button type="button" class="cms-button" @click="closePreview">返回修改</button></div><select v-if="choices.length" v-model="previewPath" aria-label="選擇預覽頁面"><option value="">目前頁面</option><option v-for="p in choices" :key="p.path" :value="p.path">{{ p.label }}</option></select><p class="cms-field-help" role="status">{{ previewState }}</p><p v-if="previewError" class="cms-error" role="alert">{{ previewError }} <a v-if="previewResult&&initialToken" :href="previewUrl" target="_blank" rel="noopener noreferrer" class="cms-button">另開效果畫面 ↗</a></p><div class="cms-effect-viewport" :class="{'cms-effect-mobile':mobile}"><iframe v-if="previewResult" :key="initialToken" ref="previewFrame" :style="frameStyle" :src="previewUrl" title="目前輸入的官網效果" @error="failPreview('預覽載入失敗，請重試；目前輸入仍保留。')" /></div></aside></AdminDialog>
 <AdminDialog :open="locationOpen" title="選擇要修改的位置" @close="locationOpen=false"><nav class="cms-block-nav cms-block-picker" aria-label="選擇官網區塊"><button v-for="b in navigationBlocks" :key="b.id" type="button" :aria-current="currentLocation===b.id?'location':undefined" @click="chooseLocation(b.id)"><AdminThumbnail :src="blockPicture(b)" :alt="b.name+'縮圖'" /><span><strong>{{ b.displayName||b.name }}</strong><small>{{ b.hint }}</small><span v-if="modified.some(m=>m.id===b.id)" class="cms-block-unsaved">未儲存</span></span></button></nav></AdminDialog>
 <AdminDialog :open="confirming" :title="confirmMode==='unpublish'?'確認暫停本頁內容':confirmMode==='save'?'確認儲存共用內容':repost?'確認重新上架':'確認要更新到官網的內容'" wide @close="confirming=false"><p v-if="confirmMode==='publish'&&repost" class="cms-withdrawn">確認後，訪客就能再次看到本次選擇上架的內容。</p><AdminPublicationReview v-if="confirmMode==='publish'" v-model="selectedChanges" :review="confirmation" />
 <template v-else><p>{{ confirmMode==='unpublish'?(pageData?.unpublishIds?'暫停後，官網將隱藏此頁面。請先確認下方的使用位置。':'這會暫停本頁管理的所有內容。使用共用資料的頁面也可能無法載入。'):'儲存草稿後，官網不會立即改變。' }}</p>
 <AdminChangeList v-if="confirmation?.current?.length" :changes="confirmation.current" /></template>
 <template v-if="needsReport">
  <AdminPublicationImpact v-if="publicationReport" :page="id" :report="publicationReport" :examples="pageData?.positionPresentation?.productExamples" />
  <p v-else-if="reportError" class="cms-error" role="alert">{{ reportError }} <button type="button" class="cms-button" @click="retryReport++">重新計算</button></p>
  <p v-else role="status">正在核對沿用範圍與預覽…</p>
 </template>
 <details v-else-if="confirmationImpacts.length" :open="confirmationImpacts.length<=6"><summary>這些內容的官網使用位置（{{ confirmationImpacts.length }}）</summary><ul><li v-for="i in confirmationImpacts" :key="i.href+i.label">{{ i.label }}</li></ul></details><p v-if="error" class="cms-error" role="alert">{{ error }}</p><div class="cms-actions"><button type="button" class="cms-button" :disabled="busy" @click="confirming=false">返回修改</button><button type="button" class="cms-button cms-button-gold" :disabled="busy||(confirmMode==='publish'&&(!needsReport||!publicationReport))" @click="save(confirmMode)">{{ busy?'處理中…':confirmMode==='unpublish'?'確認暫停':confirmMode==='save'?'確認儲存':repost?'確認重新上架':'確認更新官網' }}</button></div></AdminDialog>
</section></template>

<style scoped>
.cms-privacy-terms-footer.cms-edit-form{margin-top:24px;}
.cms-knowledge-related-articles .cms-button{max-width:100%;white-space:normal;overflow-wrap:anywhere;text-align:left;}
.cms-builder-series-common-settings>.cms-edit-form+.cms-edit-form{margin-top:24px;}
.cms-partner-common-settings>.cms-edit-form+.cms-edit-form{margin-top:24px;}
.cms-advantage-common-settings>.cms-edit-form+.cms-edit-form{margin-top:24px;}
.cms-marketing-common-settings>.cms-edit-form+.cms-edit-form{margin-top:24px;}
.cms-franchise-news-common-settings>.cms-edit-form+.cms-edit-form{margin-top:24px;}
.cms-builders-grouped-common-settings>.cms-edit-form+.cms-edit-form{margin-top:24px;}
</style>
